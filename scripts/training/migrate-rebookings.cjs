// Explicit, additive installer; never run the full historical migration chain.
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const name = '20270101223000_training_rebookings';
const sql = fs.readFileSync(
  path.join(__dirname, '../../prisma/migrations', name, 'migration.sql'),
  'utf8',
);
if (!process.argv.includes('--apply')) {
  console.log(
    'Dry run: add return-booking history and session-specific reminder keys. No historical events are fabricated; existing registrations, orders and payments are unchanged.',
  );
  process.exit(0);
}
const url = new URL(
  process.env.DATABASE_MIGRATION_URL || process.env.DATABASE_URL,
);
const expected = new URL(process.env.DATABASE_URL);
const local =
  ['127.0.0.1', 'localhost'].includes(url.hostname) &&
  url.pathname === '/sureimports_cms_preview';
const production =
  process.argv.includes('--production') &&
  url.hostname === '195.35.29.41' &&
  url.port === '3308' &&
  url.pathname === expected.pathname;
if (!local && !production) throw Error('Unexpected migration target.');
if (url.searchParams.get('sslcert'))
  url.searchParams.set(
    'sslcert',
    path.resolve(url.searchParams.get('sslcert')),
  );
const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
(async () => {
  const checksum = createHash('sha256').update(sql).digest('hex');
  const ledger =
    await db.$queryRaw`SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='_prisma_migrations'`;
  if (!local && !ledger.length)
    throw Error('Production migration ledger is missing.');
  const [record] = ledger.length
    ? await db.$queryRaw`SELECT id,checksum,finished_at FROM _prisma_migrations WHERE migration_name=${name} AND rolled_back_at IS NULL LIMIT 1`
    : [];
  if (record && (!record.finished_at || record.checksum !== checksum))
    throw Error('Existing migration requires review.');
  if (!record) {
    for (const statement of sql
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean))
      await db.$executeRawUnsafe(statement);
  }
  const tables =
    await db.$queryRaw`SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('training_rebookings')`;
  const keyColumns =
    await db.$queryRaw`SELECT COLUMN_NAME AS name FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='training_outbox' AND INDEX_NAME='training_notice_once' ORDER BY SEQ_IN_INDEX`;
  if (
    tables.length !== 1 ||
    keyColumns.map((row) => row.name).join(',') !==
      'registrationId,bookingKey,kind,channel'
  )
    throw Error('Training return-booking schema incomplete.');
  if (!record && ledger.length)
    await db.$executeRaw`INSERT INTO _prisma_migrations(id,checksum,migration_name,started_at,finished_at,applied_steps_count) VALUES(${randomUUID()},${checksum},${name},NOW(3),NOW(3),1)`;
  console.log(
    'Training return-booking migration verified. Existing commerce tables unchanged.',
  );
})()
  .catch((error) => {
    console.error(error.code || error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
