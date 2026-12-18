const fs = require('node:fs'),
  path = require('node:path');
const root = path.resolve(__dirname, '../..');
require('@next/env').loadEnvConfig(root, true);
const { PrismaClient } = require('@prisma/client');
const value = process.env.DATABASE_URL;
if (!value) throw Error('No development database configured.');
const url = new URL(value);
if (
  !['127.0.0.1', 'localhost'].includes(url.hostname) ||
  url.port !== '13317' ||
  url.pathname !== '/sureimports_cms_preview'
)
  throw Error(
    'Warranty migration is restricted to the isolated local preview database.',
  );
const statements = fs
  .readFileSync(
    path.join(
      __dirname,
      process.argv.includes('--fez') ? 'fez-schema.sql' : 'schema.sql',
    ),
    'utf8',
  )
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
if (!process.argv.includes('--apply')) {
  console.log(
    JSON.stringify({
      localOnly: true,
      tables: statements.length,
      action: 'dry-run',
      apply: 'node scripts/warranty/migrate.cjs --apply',
    }),
  );
  process.exit(0);
}
const db = new PrismaClient({ datasources: { db: { url: value } } });
(async () => {
  for (const sql of statements) await db.$executeRawUnsafe(sql);
  for (const [table, column, definition] of [
    ['warranty_claims', 'lastReminderAt', 'DATETIME(3) NULL'],
    ...(process.argv.includes('--fez')
      ? [
          ['warranty_fez_jobs', 'accountKey', 'CHAR(64) NULL'],
          ['warranty_fez_inbox', 'accountKey', 'CHAR(64) NULL'],
        ]
      : []),
    [
      'warranty_quotes',
      'resumeStage',
      "VARCHAR(30) NOT NULL DEFAULT 'APPROVED'",
    ],
  ]) {
    const rows = await db.$queryRawUnsafe(
      'SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=?',
      table,
      column,
    );
    if (!rows.length)
      await db.$executeRawUnsafe(
        `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`,
      );
  }
  console.log(
    JSON.stringify({
      localOnly: true,
      tables: statements.length,
      action: 'applied',
      productionChanges: 0,
    }),
  );
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
