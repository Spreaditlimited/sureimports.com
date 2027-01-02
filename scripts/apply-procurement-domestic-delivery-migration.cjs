// Apply only the additive supplier-delivery table; never run unrelated migrations.
const { PrismaClient } = require('@prisma/client');
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const name = '20270102160000_procurement_domestic_delivery';
const url = new URL(process.env.DATABASE_URL);
const local =
  url.hostname === '127.0.0.1' &&
  url.port === '13317' &&
  url.pathname === '/sureimports_cms_preview';
if (
  !local &&
  (!process.argv.includes('--production') ||
    url.hostname !== '195.35.29.41' ||
    url.port !== '3308' ||
    url.pathname !== '/sureimports')
)
  throw Error('Unexpected or unapproved database target.');
const certificate = url.searchParams.get('sslcert');
if (certificate && !certificate.startsWith('/'))
  url.searchParams.set('sslcert', resolve(certificate));
const db = new PrismaClient({ datasources: { db: { url: url.href } } });
(async () => {
  const sql = readFileSync(
    resolve('prisma/migrations', name, 'migration.sql'),
    'utf8',
  );
  const checksum = createHash('sha256').update(sql).digest('hex');
  if (
    !/^CREATE TABLE IF NOT EXISTS procurement_domestic_delivery \(/.test(sql) ||
    sql.split(';').filter((s) => s.trim()).length !== 1
  )
    throw Error('Unexpected migration SQL.');
  const history =
    await db.$queryRaw`SELECT checksum,finished_at,rolled_back_at FROM _prisma_migrations WHERE migration_name=${name}`;
  if (history.some((r) => !r.finished_at && !r.rolled_back_at))
    throw Error('An unfinished migration requires inspection.');
  const applied = history.filter((r) => r.finished_at && !r.rolled_back_at);
  if (
    applied.length &&
    (applied.length !== 1 || applied[0].checksum !== checksum)
  )
    throw Error('Migration checksum mismatch.');
  async function verify() {
    const columns =
      await db.$queryRaw`SELECT COLUMN_NAME name,DATA_TYPE type FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='procurement_domestic_delivery'`;
    const fk =
      await db.$queryRaw`SELECT DELETE_RULE rule FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME='procurement_domestic_delivery' AND REFERENCED_TABLE_NAME='orders'`;
    if (
      columns.length !== 4 ||
      !columns.some((c) => c.name === 'data' && c.type === 'json') ||
      !fk.some((f) => f.rule === 'CASCADE')
    )
      throw Error('Supplier-delivery schema verification failed.');
  }
  if (applied.length) {
    await verify();
    console.log(
      JSON.stringify({ migration: name, verified: true, alreadyApplied: true }),
    );
    return;
  }
  const exists =
    await db.$queryRaw`SELECT TABLE_NAME name FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='procurement_domestic_delivery'`;
  if (exists.length) throw Error('Unrecorded table requires inspection.');
  if (!process.argv.includes('--apply')) {
    console.log(
      JSON.stringify({
        migration: name,
        checksum,
        mode: 'dry-run',
        changes:
          'One new delivery metadata table; existing orders and payments unchanged.',
      }),
    );
    return;
  }
  const backup = process.argv.find((v) => v.startsWith('--backup='));
  if (!backup) throw Error('Supply a private --backup path.');
  const schema = await db.$queryRaw`SHOW CREATE TABLE orders`;
  writeFileSync(
    backup.slice(9),
    JSON.stringify(
      {
        migration: name,
        checksum,
        at: new Date().toISOString(),
        schema,
        history,
      },
      null,
      2,
    ),
    { mode: 0o600, flag: 'wx' },
  );
  const id = randomUUID();
  await db.$executeRaw`INSERT INTO _prisma_migrations(id,checksum,migration_name,started_at,applied_steps_count) VALUES(${id},${checksum},${name},NOW(3),0)`;
  await db.$executeRawUnsafe(sql);
  await verify();
  await db.$executeRaw`UPDATE _prisma_migrations SET finished_at=NOW(3),applied_steps_count=1 WHERE id=${id}`;
  console.log(
    JSON.stringify({
      migration: name,
      applied: true,
      verified: true,
      existingOrderAndPaymentRowsWritten: 0,
    }),
  );
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
