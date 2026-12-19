/* Default: read-only. Apply to production only as part of an owner-approved release. */
const fs = require('node:fs');
const path = require('node:path');
const { PrismaClient, Prisma } = require('@prisma/client');
const args = process.argv.slice(2);
const applyLocal = args.includes('--apply-local');
const applyRelease = args.includes('--apply-approved-release');
const url = new URL(process.env.DATABASE_URL);
if (
  applyLocal &&
  (url.hostname !== '127.0.0.1' ||
    url.port !== '13317' ||
    url.pathname !== '/sureimports_cms_preview')
)
  throw Error('Refused: expected isolated Sure Imports preview database.');
const cert = url.searchParams.get('sslcert');
if (cert && !cert.startsWith('/'))
  url.searchParams.set('sslcert', path.resolve(cert));
const db = new PrismaClient({
  datasources: { db: { url: url.href } },
  log: [],
});
const key = 'PHONES_AND_LAPTOPS'; // Preserve the service identity and historical ledger links.
const data = {
  displayName: 'Phones, laptops, watches & tablets',
  description:
    'NGN-only commission per eligible phone, laptop, watch or tablet in a paid Nigeria retail order.',
  eligibleAmountBasis: 'PER_ELIGIBLE_GADGET',
  exclusionNotes:
    'Nigeria retail purchases only; gadget commissions are paid in NGN, never USD. Accessories are excluded. Previously recorded commissions retain their original amounts.',
};
(async () => {
  const before = await db.affiliate_program_services.findUnique({
    where: { serviceKey: key },
    include: { currencyRates: true },
  });
  if (!before && !applyLocal)
    throw Error('Expected existing gadget commission service was not found.');
  if (before && (before.commissionType !== 'FIXED' || !before.active))
    throw Error('Service configuration changed; review before applying.');
  const ngn = before?.currencyRates.find((r) => r.currency === 'NGN');
  if (!ngn && !applyLocal)
    throw Error('Expected existing NGN rate was not found.');
  if (
    ngn &&
    (!ngn.active || !['10000', '20000'].includes(String(ngn.fixedAmount)))
  )
    throw Error('Unexpected NGN commission rate; review before applying.');
  const proposal = {
    serviceKey: key,
    ...data,
    fixedNgnPerGadget: 10000,
    existingRecordedCommissions: 'unchanged',
    otherCurrencyRates: 'disabled for gadgets only; historical amounts retained',
    apply: applyLocal || applyRelease,
  };
  console.log(JSON.stringify(proposal, null, 2));
  if (!applyLocal && !applyRelease) return;
  const backup = args.find((a) => a.startsWith('--backup='))?.slice(9);
  if (
    !backup ||
    !path.isAbsolute(backup) ||
    backup.startsWith(process.cwd() + path.sep)
  )
    throw Error(
      'An absolute private backup path outside the repository is required.',
    );
  const ledger = await db.affiliate_conversions.findMany({
    where: { service: { serviceKey: key } },
    select: {
      id: true,
      commissionAmount: true,
      commissionRate: true,
      commissionBasisQuantity: true,
      status: true,
    },
    orderBy: { id: 'asc' },
  });
  fs.writeFileSync(
    backup,
    JSON.stringify(
      { at: new Date().toISOString(), before, ledger, proposal },
      null,
      2,
    ),
    { mode: 0o600, flag: 'wx' },
  );
  await db.$transaction(async (tx) => {
    let service;
    if (before) {
      const changed = await tx.affiliate_program_services.updateMany({
        where: { id: before.id, updatedAt: before.updatedAt },
        data,
      });
      if (changed.count !== 1)
        throw Error('Service changed concurrently; no update applied.');
      service = before;
    } else
      service = await tx.affiliate_program_services.create({
        data: {
          ...data,
          pidService: 'afsvc_phones_laptops',
          serviceKey: key,
          commissionType: 'FIXED',
          approvalMode: 'MANUAL',
          reviewPeriodDays: 14,
          sortOrder: 30,
        },
      });
    if (ngn) {
      const changed = await tx.affiliate_service_commission_rates.updateMany({
        where: { id: ngn.id, updatedAt: ngn.updatedAt },
        data: { fixedAmount: new Prisma.Decimal(10000), active: true },
      });
      if (changed.count !== 1)
        throw Error('Rate changed concurrently; no update applied.');
    } else
      await tx.affiliate_service_commission_rates.create({
        data: {
          serviceId: service.id,
          currency: 'NGN',
          fixedAmount: new Prisma.Decimal(10000),
          active: true,
        },
      });
    for (const rate of before?.currencyRates ?? []) {
      if (rate.currency === 'NGN' || !rate.active) continue;
      const disabled = await tx.affiliate_service_commission_rates.updateMany({
        where: { id: rate.id, updatedAt: rate.updatedAt },
        data: { active: false },
      });
      if (disabled.count !== 1)
        throw Error('Currency rate changed concurrently; no update applied.');
    }
  });
  const after = await db.affiliate_conversions.findMany({
    where: { service: { serviceKey: key } },
    select: {
      id: true,
      commissionAmount: true,
      commissionRate: true,
      commissionBasisQuantity: true,
      status: true,
    },
    orderBy: { id: 'asc' },
  });
  if (JSON.stringify(ledger) !== JSON.stringify(after))
    throw Error(
      'Commission ledger changed concurrently; compare the private backup before continuing.',
    );
  console.log('Rate configured. Existing commission records were not changed.');
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
