const { PrismaClient } = require('@prisma/client');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const name = '20261221153000_admin_activity';
const url = new URL(process.env.DATABASE_URL);
if (
  !process.argv.includes('--production') &&
  !(
    url.hostname === '127.0.0.1' &&
    url.port === '13317' &&
    url.pathname === '/sureimports_cms_preview'
  )
)
  throw Error(
    'Local preview database required; production needs explicit --production approval.',
  );
const cert = url.searchParams.get('sslcert');
if (cert && !cert.startsWith('/'))
  url.searchParams.set('sslcert', resolve(cert));
const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });
(async () => {
  const sql = readFileSync(
    resolve('prisma/migrations', name, 'migration.sql'),
    'utf8',
  );
  const checksum = createHash('sha256').update(sql).digest('hex');
  const rows =
    await db.$queryRaw`SELECT checksum,finished_at,rolled_back_at FROM _prisma_migrations WHERE migration_name=${name}`;
  if (rows.some((r) => r.finished_at && !r.rolled_back_at)) {
    if (
      !rows.some(
        (r) => r.finished_at && !r.rolled_back_at && r.checksum === checksum,
      )
    )
      throw Error('Migration checksum mismatch');
    console.log('Migration already applied.');
    return;
  }
  if (rows.some((r) => !r.finished_at && !r.rolled_back_at))
    throw Error('Unfinished migration needs inspection');
  const statements = sql
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean);
  if (statements.length !== 8 || statements.slice(0,2).some(s=>!/^CREATE TABLE admin_activity_(requests|results)\s*\(/.test(s)) || statements.slice(2).some(s=>!/^ALTER TABLE (shop_phone_device_events|invoice_audit_logs|warranty_events|refund_events|vehicle_events|wholesale_carton_events) ADD INDEX activity_/.test(s))) throw Error('Unexpected migration SQL');
  if (!process.argv.includes('--apply')) {
    console.log(
      'Ready: two activity tables and six online date indexes. No financial or order records are changed.',
    );
    return;
  }
  const id = randomUUID();
  await db.$executeRaw`INSERT INTO _prisma_migrations(id,checksum,migration_name,started_at,applied_steps_count) VALUES(${id},${checksum},${name},NOW(3),0)`;
  for (const statement of statements) await db.$executeRawUnsafe(statement);
  await db.$executeRaw`UPDATE _prisma_migrations SET finished_at=NOW(3),applied_steps_count=1 WHERE id=${id}`;
  console.log(
    'Applied unified activity tables and online timeline indexes. Existing data unchanged.',
  );
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
