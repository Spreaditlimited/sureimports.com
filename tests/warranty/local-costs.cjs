const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const root = path.resolve(__dirname, '../..'),
  ts = require(root + '/node_modules/typescript');
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    f,
  );
require(root + '/node_modules/@next/env').loadEnvConfig(root, true);
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, '127.0.0.1');
assert.equal(u.port, '13317');
assert.equal(u.pathname, '/sureimports_cms_preview');
assert.equal(process.env.WARRANTY_NOTIFICATIONS_ENABLED, '0');
const { PrismaClient } = require(root + '/node_modules/@prisma/client'),
  db = new PrismaClient(),
  { warrantyStore } = require(root + '/lib/warranty/store.ts'),
  store = warrantyStore(db);
const f = JSON.parse(
  fs.readFileSync(
    '/private/tmp/sureimports-local-cms-20261218/warranty-fixtures.json',
  ),
);
(async () => {
  const a = await db.admin.findFirst(),
    admin = { id: a.pidUser, kind: 'ADMIN', canEdit: true, canFinance: true },
    customer = { id: f.customerId, kind: 'CUSTOMER' },
    id = f.laptopClaimId;
  const mutate = async (action, data = {}) => {
    const d = await store.read(admin, id);
    return store.mutate(admin, id, {
      action,
      revision: d.claim.revision,
      ...data,
    });
  };
  const accept = async (quoteId) => {
    const d = await store.read(customer, id);
    return store.accept(customer, id, {
      revision: d.claim.revision,
      quoteId,
      accepted: true,
    });
  };
  await mutate('stage', {
    stage: 'REVIEW',
    note: 'Synthetic laptop terms and purchase review started.',
  });
  await mutate('verify', {
    months: 3,
    deliveredAt: '2026-11-18',
    serial: 'SYNTHETIC-LAPTOP-COSTS',
    evidence: 'Synthetic delivery and sold three-month coverage verified.',
  });
  await mutate('eligibility', {
    decision: 'ELIGIBLE',
    note: 'Synthetic fault is covered under the sold warranty terms.',
  });
  await mutate('stage', {
    stage: 'APPROVED',
    note: 'Synthetic return approved subject to agreed costs.',
  });
  await mutate('quote', {
    lines: [
      {
        label: 'Synthetic collection fee',
        amountMinor: 100000,
        payer: 'CUSTOMER',
      },
    ],
  });
  let d = await store.read(customer, id),
    first = d.quotes[0].id;
  await accept(first);
  await mutate('quote', {
    lines: [
      {
        label: 'Revised synthetic collection fee',
        amountMinor: 200000,
        payer: 'CUSTOMER',
      },
    ],
  });
  await assert.rejects(accept(first), (e) => e.status === 409);
  d = await store.read(customer, id);
  assert.equal(d.quotes[0].status, 'PENDING');
  assert.equal(d.quotes[1].status, 'SUPERSEDED');
  await mutate('waive', {
    note: 'Synthetic finance approval waives the revised customer fee.',
  });
  d = await store.read(admin, id);
  assert.equal(d.claim.stage, 'APPROVED');
  assert.equal(d.quotes[0].status, 'WAIVED');
  const ref = 'SYNTHETIC-COST-' + Date.now();
  await mutate('shipment', {
    leg: 'PICKUP',
    carrier: 'Fez synthetic fixture',
    reference: ref,
    status: 'SCHEDULED',
    note: 'Synthetic manual booking; no carrier contacted.',
  });
  await mutate('stage', {
    stage: 'PICKUP',
    note: 'Synthetic pickup record confirmed by staff.',
  });
  await mutate('shipment', {
    leg: 'PICKUP',
    carrier: 'Fez synthetic fixture',
    reference: ref,
    status: 'COLLECTED',
    note: 'Synthetic collection receipt checked locally.',
  });
  await mutate('stage', {
    stage: 'COLLECTED',
    note: 'Synthetic collection evidence confirmed.',
  });
  await mutate('stage', {
    stage: 'INSPECTION',
    identityConfirmed: true,
    note: 'Synthetic device identity and received condition match.',
  });
  await mutate('stage', {
    stage: 'REPAIR',
    remedy: 'REPAIR',
    note: 'Synthetic inspection confirms the covered repair.',
  });
  await mutate('quote', {
    lines: [
      { label: 'Covered repair', amountMinor: 500000, payer: 'SURE_IMPORTS' },
    ],
  });
  d = await store.read(customer, id);
  assert.equal(Number(d.quotes[0].totalMinor), 0);
  await accept(d.quotes[0].id);
  await assert.rejects(
    mutate('stage', {
      stage: 'APPROVED',
      note: 'Must not reset a repair to the beginning.',
    }),
    (e) => e.status === 409,
  );
  await mutate('stage', {
    stage: 'REPAIR',
    note: 'Resume the existing repair after no-charge quote acceptance.',
  });
  d = await store.read(admin, id);
  assert.equal(d.claim.stage, 'REPAIR');
  assert.equal(d.entitlement.warrantyMonths, 3);
  const phone = await store.read(admin, f.phoneClaimId);
  await store.mutate(admin, f.phoneClaimId, {
    action: 'stage',
    revision: phone.claim.revision,
    stage: 'APPROVED',
    note: 'Synthetic reopened case remains eligible on the original terms.',
  });
  const p = await store.read(admin, f.phoneClaimId);
  await assert.rejects(
    store.mutate(admin, f.phoneClaimId, {
      action: 'quote',
      revision: p.claim.revision,
      lines: [
        { label: 'Changed paid fee', amountMinor: 300000, payer: 'CUSTOMER' },
      ],
    }),
    (e) => e.status === 409,
  );
  fs.writeFileSync(
    root + '/deliverables/warranty-cost-verification.json',
    JSON.stringify(
      {
        localOnly: true,
        checks: [
          'changed quote supersedes previous acceptance',
          'old quote acceptance rejected',
          'finance waiver restores prior stage',
          'zero-customer-cost acceptance permits progress',
          'mid-repair quote resumes repair without resetting the case',
          'paid quote replacement blocked pending finance reconciliation',
        ],
        realPayments: 0,
        courierBookings: 0,
      },
      null,
      2,
    ),
  );
  console.log('PASS 6 fee lifecycle checks; no payments or bookings made.');
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
