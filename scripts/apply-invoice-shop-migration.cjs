// Apply only this additive migration; never run unrelated pending migrations.
const { PrismaClient } = require('@prisma/client');
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const name = '20261223090000_invoice_shop_products';
const url = new URL(process.env.DATABASE_URL);
const local =
  url.hostname === '127.0.0.1' &&
  url.port === '13317' &&
  url.pathname === '/sureimports_cms_preview';
if (!local && !process.argv.includes('--production'))
  throw Error('Production requires release approval and --production.');
if (
  !local &&
  (url.hostname !== '195.35.29.41' ||
    url.port !== '3308' ||
    url.pathname !== '/sureimports')
)
  throw Error('Unexpected production database.');
const cert = url.searchParams.get('sslcert');
if (cert && !cert.startsWith('/'))
  url.searchParams.set('sslcert', resolve(cert));
const db = new PrismaClient({ datasources: { db: { url: url.href } } });
(async () => {
  const sql = readFileSync(
    resolve('prisma/migrations', name, 'migration.sql'),
    'utf8',
  );
  const checksum = createHash('sha256').update(sql).digest('hex');
  const rows =
    await db.$queryRaw`SELECT checksum,finished_at,rolled_back_at FROM _prisma_migrations WHERE migration_name=${name}`;
  const applied = rows.filter((r) => r.finished_at && !r.rolled_back_at);
  if (
    applied.length &&
    (applied.length !== 1 || applied[0].checksum !== checksum)
  )
    throw Error('Migration checksum/history needs inspection.');
  if (rows.some((r) => !r.finished_at && !r.rolled_back_at))
    throw Error('An unfinished migration needs inspection before retrying.');
  async function verify() {
    const columns =
      await db.$queryRaw`SELECT COLUMN_NAME AS name,DATA_TYPE AS type,IS_NULLABLE AS nullable FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='invoice_items' AND COLUMN_NAME IN ('shopProductId','shopSnapshot','shopSaleId')`;
    const [table] =
      await db.$queryRaw`SELECT COUNT(*) AS count FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='invoice_shop_orders'`;
    const indexes =
      await db.$queryRaw`SELECT INDEX_NAME AS name,NON_UNIQUE AS nonUnique,COLUMN_NAME AS col FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='invoice_items' AND INDEX_NAME IN ('invoice_items_shopSaleId_key','invoice_items_shopProductId_idx')`;
    if (
      columns.length !== 3 ||
      columns.some(
        (c) =>
          c.nullable !== 'YES' ||
          c.type !== (c.name === 'shopSnapshot' ? 'json' : 'varchar'),
      ) ||
      Number(table.count) !== 1 ||
      !indexes.some(
        (i) =>
          i.name === 'invoice_items_shopSaleId_key' &&
          Number(i.nonUnique) === 0 &&
          i.col === 'shopSaleId',
      ) ||
      !indexes.some(
        (i) =>
          i.name === 'invoice_items_shopProductId_idx' &&
          i.col === 'shopProductId',
      )
    )
      throw Error('Invoice-shop schema verification failed.');
  }
  if (applied.length) {
    await verify();
    console.log(
      JSON.stringify({
        migration: name,
        checksum,
        alreadyApplied: true,
        verified: true,
      }),
    );
    return;
  }
  const existing =
    await db.$queryRaw`SELECT TABLE_NAME,COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND ((TABLE_NAME='invoice_items' AND COLUMN_NAME IN ('shopProductId','shopSnapshot','shopSaleId')) OR TABLE_NAME='invoice_shop_orders')`;
  if (existing.length)
    throw Error('Unrecorded/partial schema changes need inspection.');
  const statements = sql
    .replace(/^\s*--[^\n]*$/gm, '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    statements.length !== 2 ||
    !statements[0].startsWith('ALTER TABLE invoice_items\n') ||
    !statements[1].startsWith('CREATE TABLE invoice_shop_orders (')
  )
    throw Error('Unexpected migration SQL.');
  if (!process.argv.includes('--apply')) {
    console.log(
      JSON.stringify({
        migration: name,
        checksum,
        mode: 'dry-run',
        changes:
          'Three nullable invoice-item columns, two indexes and one fulfilment-metadata table.',
      }),
    );
    return;
  }
  const backupArg = process.argv.find((arg) => arg.startsWith('--backup='));
  if (!backupArg)
    throw Error('Supply --backup=/private/path/schema-before.json.');
  const schema = {};
  for (const table of [
    'invoice_items',
    'invoices',
    'invoice_payments',
    'store_sales',
    'payments',
  ])
    schema[table] = await db.$queryRawUnsafe(
      'SHOW CREATE TABLE `' + table + '`',
    );
  writeFileSync(
    backupArg.slice('--backup='.length),
    JSON.stringify(
      { migration: name, checksum, savedAt: new Date().toISOString(), schema },
      null,
      2,
    ),
    { mode: 0o600, flag: 'wx' },
  );
  const id = randomUUID();
  await db.$executeRaw`INSERT INTO _prisma_migrations(id,checksum,migration_name,started_at,applied_steps_count) VALUES(${id},${checksum},${name},NOW(3),0)`;
  // MySQL DDL commits implicitly. Keep the migration unfinished on failure for inspection.
  for (const statement of statements) await db.$executeRawUnsafe(statement);
  await verify();
  await db.$executeRaw`UPDATE _prisma_migrations SET finished_at=NOW(3),applied_steps_count=1 WHERE id=${id}`;
  console.log(
    JSON.stringify({
      migration: name,
      checksum,
      applied: true,
      verified: true,
      financialRowsWritten: 0,
    }),
  );
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
