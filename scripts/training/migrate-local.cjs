// Local-only installer. This script cannot migrate a remote or production database.
const fs = require('node:fs');
const path = require('node:path');
require('@next/env').loadEnvConfig(process.cwd(), true);
const { PrismaClient } = require('@prisma/client');
const url = new URL(process.env.DATABASE_URL);
if (
  !['localhost', '127.0.0.1'].includes(url.hostname) ||
  url.pathname !== '/sureimports_cms_preview'
)
  throw Error('Only the isolated Sure Imports local preview is permitted.');
const db = new PrismaClient();
(async () => {
  const sql = fs.readFileSync(
    path.join(
      process.cwd(),
      'prisma/migrations/20261230090000_live_training/migration.sql',
    ),
    'utf8',
  );
  for (const statement of sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean))
    await db.$executeRawUnsafe(statement);
  console.log(
    'Installed the four additive training tables in the isolated local preview. Production unchanged.',
  );
})().finally(() => db.$disconnect());
