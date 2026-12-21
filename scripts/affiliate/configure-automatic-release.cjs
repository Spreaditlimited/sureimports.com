/* Read-only by default. Deployment approval is required before production application. */
const fs = require('node:fs'),
  path = require('node:path');
const { PrismaClient } = require('@prisma/client');
const keys = [
  'BUY_FROM_CHINESE_WEBSITES',
  'SUPPLIER_REPORTS',
  'PHONES_AND_LAPTOPS',
  'SUPPLIER_INTELLIGENCE',
  'SUPPLIER_VERIFICATION',
  'SHIP_WITH_US',
  'LINESCOUT_SOURCING',
];
const args = process.argv.slice(2),
  local = args.includes('--apply-local'),
  release = args.includes('--apply-approved-release');
const u = new URL(process.env.DATABASE_URL);
if (
  local &&
  (u.hostname !== '127.0.0.1' ||
    u.port !== '13317' ||
    u.pathname !== '/sureimports_cms_preview')
)
  throw Error('Expected isolated local database.');
const cert = u.searchParams.get('sslcert');
if (cert && !cert.startsWith('/'))
  u.searchParams.set('sslcert', path.resolve(cert));
const db = new PrismaClient({ datasources: { db: { url: u.href } }, log: [] });
(async () => {
  const services = await db.affiliate_program_services.findMany({
    where: { serviceKey: { in: keys } },
  });
  if (services.length !== keys.length)
    throw Error('Expected all seven programme services.');
  const conversions = await db.affiliate_conversions.findMany({
    where: { serviceId: { in: services.map((s) => s.id) } },
    include: { payoutItem: true },
    orderBy: { id: 'asc' },
  });
  const pending = conversions.filter(
    (c) => c.status === 'PENDING' && !c.payoutItem,
  );
  console.log(
    JSON.stringify(
      {
        services: services.length,
        pendingToSchedule: pending.length,
        policy: 'AUTOMATIC, 14 complete days, guarded release only',
        amountsAndStatuses: 'unchanged',
        apply: local || release,
      },
      null,
      2,
    ),
  );
  if (!local && !release) return;
  const backup = args.find((a) => a.startsWith('--backup='))?.slice(9);
  if (
    !backup ||
    !path.isAbsolute(backup) ||
    backup.startsWith(process.cwd() + path.sep)
  )
    throw Error(
      'Private absolute backup path outside the repository required.',
    );
  fs.writeFileSync(
    backup,
    JSON.stringify(
      { at: new Date().toISOString(), services, conversions },
      null,
      2,
    ),
    { mode: 0o600, flag: 'wx' },
  );
  // Verify the additive tables were applied first; never activate against the old unguarded worker.
  await db.$queryRaw`SELECT conversionId FROM affiliate_release_checks LIMIT 1`;
  await db.$transaction(async (tx) => {
    for (const s of services) {
      const r = await tx.affiliate_program_services.updateMany({
        where: { id: s.id, updatedAt: s.updatedAt },
        data: { approvalMode: 'AUTOMATIC', reviewPeriodDays: 14 },
      });
      if (r.count !== 1) throw Error('Service changed concurrently.');
    }
    for (const c of pending) {
      const maturity = new Date(c.createdAt.getTime() + 14 * 86400000);
      const releaseAt =
        c.releaseAt && c.releaseAt > maturity ? c.releaseAt : maturity;
      const r = await tx.affiliate_conversions.updateMany({
        where: {
          id: c.id,
          status: 'PENDING',
          updatedAt: c.updatedAt,
          payoutItem: { is: null },
        },
        data: { releaseMode: 'AUTOMATIC', releaseAt },
      });
      if (r.count !== 1) throw Error('Commission changed concurrently.');
    }
  });
  console.log(
    'Automatic review policy scheduled. No commission was approved, repriced or paid by this script.',
  );
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
