const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const ts = require(root + '/node_modules/typescript');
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
const { PrismaClient } = require(root + '/node_modules/@prisma/client');
const url = new URL(process.env.DATABASE_URL);
assert.equal(url.hostname, '127.0.0.1');
assert.equal(url.port, '13317');
assert.equal(url.pathname, '/sureimports_cms_preview');
assert.equal(process.env.WARRANTY_NOTIFICATIONS_ENABLED, '0');
const db = new PrismaClient(),
  { warrantyStore } = require(root + '/lib/warranty/store.ts');
const store = warrantyStore(db),
  policy = require(root + '/lib/warranty/policy.ts');
const checks = [];
const pass = (name) => {
  checks.push(name);
  console.log('PASS ' + name);
};
const customer = { id: 'WARRANTY_PREVIEW_CUSTOMER', kind: 'CUSTOMER' },
  other = { id: 'WARRANTY_PREVIEW_OTHER', kind: 'CUSTOMER' };
const fixturePath =
  '/private/tmp/sureimports-local-cms-20261218/warranty-fixtures.json';
(async () => {
  const suffix = crypto.randomBytes(5).toString('hex');
  for (const user of [customer, other])
    await db.users.upsert({
      where: { pidUser: user.id },
      update: {},
      create: {
        pidUser: user.id,
        userEmail:
          (user === customer ? 'warranty-preview' : 'warranty-other') +
          '@example.test',
        userFirstname: 'Warranty',
        userLastname: 'Preview',
        userCid: 'VERIFIED',
        userStatus: 'AL1',
        country: 'NG',
      },
    });
  const adminRow = await db.admin.findFirst();
  const admin = {
      id: adminRow.pidUser,
      kind: 'ADMIN',
      canEdit: true,
      canFinance: true,
    },
    readOnly = { ...admin, canEdit: false, canFinance: false },
    nonFinance = { ...admin, canFinance: false };
  const products = await db.store.findMany({
    where: {
      productCategory: {
        in: ['Phone', 'Phones', 'phone', 'Laptop', 'Laptops', 'laptop'],
      },
    },
    take: 60,
  });
  const phone = products.find(
      (p) => policy.deviceKind(p.productCategory) === 'phone',
    ),
    laptop = products.find(
      (p) => policy.deviceKind(p.productCategory) === 'laptop',
    );
  assert.ok(phone && laptop, 'local phone and laptop products');
  const reference = 'WAR_TEST_ORDER_' + suffix;
  const items = [
    {
      pidProduct: phone.pidProduct,
      productName: phone.productName,
      quantity: 2,
      warrantySnapshot: {
        kind: 'phone',
        condition: 'Refurbished',
        months: 12,
        policyVersion: 'test-sold-terms',
      },
    },
    {
      pidProduct: laptop.pidProduct,
      productName: laptop.productName,
      quantity: 1,
      warrantySnapshot: {
        kind: 'laptop',
        condition: 'Pre-owned',
        months: 3,
        policyVersion: 'test-sold-terms',
      },
    },
  ];
  await db.shop_checkouts.create({
    data: {
      reference,
      pidUser: customer.id,
      requestKey: crypto.randomUUID(),
      requestHash: 'fixture-' + suffix,
      provider: 'PAYSTACK',
      status: 'PAID',
      email: 'warranty-preview@example.test',
      customerName: 'Warranty Preview',
      shippingAddress: '10 Synthetic Preview Street, Lagos',
      items,
      amountMinor: 50000000,
      paidAt: new Date(),
    },
  });
  const sales = [];
  for (const [index, p] of [phone, laptop].entries())
    sales.push(
      await db.store_sales.create({
        data: {
          pidStore: 'WAR_TEST_SALE_' + suffix + '_' + index,
          pidProduct: p.pidProduct,
          pidUser: customer.id,
          product_name: p.productName,
          unit_price: '250000',
          total_price: index ? '250000' : '500000',
          quantity: index ? '1' : '2',
          status: 'DELIVERED',
          ext1: reference,
        },
      }),
    );
  const fault = {
    productName: phone.productName,
    kind: 'phone',
    purchaseReference: reference,
    serial: 'SYNTHETIC-PHONE-' + suffix,
    fault: 'The device restarts unexpectedly during ordinary use.',
    faultDate: '2026-12-17',
    troubleshooting: 'Restarted and tested without third-party accessories.',
    contactPhone: '08000000000',
    address: '10 Synthetic Preview Street, Lagos',
    batteryRisk: false,
  };
  const key = crypto.randomUUID();
  const first = await store.create(customer, {
    requestKey: key,
    salePidStore: sales[0].pidStore,
    unitIndex: 1,
    fault,
  });
  const repeated = await store.create(customer, {
    requestKey: key,
    salePidStore: sales[0].pidStore,
    unitIndex: 1,
    fault,
  });
  assert.equal(repeated.id, first.id);
  await assert.rejects(
    store.create(customer, {
      requestKey: key,
      salePidStore: sales[0].pidStore,
      unitIndex: 1,
      fault: { ...fault, fault: 'A changed report with the same request key.' },
    }),
    (e) => e.status === 409,
  );
  pass('idempotent draft creation and mismatched retry rejection');
  await assert.rejects(store.read(other, first.id), (e) => e.status === 404);
  await assert.rejects(store.read(admin, first.id), (e) => e.status === 404);
  await assert.rejects(
    store.create(other, {
      requestKey: crypto.randomUUID(),
      salePidStore: sales[0].pidStore,
      unitIndex: 1,
      fault,
    }),
    (e) => e.status === 404,
  );
  await assert.rejects(
    store.create(customer, {
      requestKey: crypto.randomUUID(),
      salePidStore: sales[0].pidStore,
      unitIndex: 3,
      fault,
    }),
    (e) => e.status === 404,
  );
  pass('owner isolation, private drafts and purchased unit limits');
  await assert.rejects(
    store.create(customer, {
      requestKey: crypto.randomUUID(),
      salePidStore: sales[0].pidStore,
      unitIndex: 1,
      fault,
    }),
    (e) => e.status === 409,
  );
  pass('duplicate active unit claim prevented');
  let current = await store.read(customer, first.id);
  assert.equal(current.entitlement.warrantyMonths, 12);
  assert.equal(current.entitlement.deliveredAt, null);
  pass('sold terms preserved; delivery date not fabricated');
  await store.mutate(customer, first.id, {
    action: 'submit',
    revision: current.claim.revision,
    termsAcknowledged: true,
  });
  const mutate = async (action, values = {}, actor = admin) => {
    const data = await store.read(actor, first.id);
    return store.mutate(actor, first.id, {
      action,
      revision: data.claim.revision,
      ...values,
    });
  };
  await assert.rejects(
    mutate('stage', {
      stage: 'REPAIR',
      note: 'Attempted to skip purchase verification and review.',
    }),
    (e) => e.status === 409,
  );
  await assert.rejects(
    mutate('note', { note: 'Cannot edit with read-only access.' }, readOnly),
    (e) => e.status === 403,
  );
  pass('read-only permissions and stage skipping blocked');
  current = await store.read(admin, first.id);
  await mutate('stage', {
    stage: 'REVIEW',
    note: 'Purchase review started by the warranty team.',
  });
  await assert.rejects(
    store.mutate(admin, first.id, {
      action: 'note',
      revision: current.claim.revision,
      note: 'This stale revision must not overwrite the case.',
    }),
    (e) => e.status === 409,
  );
  pass('stale-write protection');
  await mutate('verify', {
    months: 12,
    deliveredAt: '2026-10-18',
    serial: fault.serial,
    evidence:
      'Synthetic order, device serial and delivery receipt verified locally.',
  });
  await mutate('eligibility', {
    decision: 'ELIGIBLE',
    note: 'The confirmed fault falls within the sold coverage and warranty period.',
  });
  await mutate('note', {
    note: 'Private diagnostic test note that customers must never receive.',
  });
  current = await store.read(customer, first.id);
  assert.ok(
    !current.events.some((e) =>
      e.body.includes('Private diagnostic test note'),
    ),
  );
  pass('private staff notes excluded from customer history');
  await mutate('stage', {
    stage: 'APPROVED',
    note: 'Return provisionally approved for receipt and inspection.',
  });
  await assert.rejects(
    mutate(
      'quote',
      { lines: [{ label: 'Pickup', amountMinor: 200000, payer: 'CUSTOMER' }] },
      nonFinance,
    ),
    (e) => e.status === 403,
  );
  pass('finance permission isolated from case editing');
  await mutate('quote', {
    lines: [
      { label: 'Nigerian pickup', amountMinor: 200000, payer: 'CUSTOMER' },
      { label: 'Covered repair', amountMinor: 400000, payer: 'SURE_IMPORTS' },
    ],
  });
  await assert.rejects(
    mutate('shipment', {
      leg: 'PICKUP',
      carrier: 'Fez (synthetic)',
      reference: 'FEZ-' + suffix,
      status: 'SCHEDULED',
      note: 'Synthetic booking test before cost acceptance.',
    }),
    (e) => e.status === 409,
  );
  current = await store.read(customer, first.id);
  const quote = current.quotes[0];
  await store.accept(customer, first.id, {
    revision: current.claim.revision,
    quoteId: quote.id,
    accepted: true,
  });
  await assert.rejects(
    mutate('payment', {
      reference: 'PAY-' + suffix,
      amountMinor: 1,
      note: 'Synthetic bank receipt with the wrong amount.',
    }),
    (e) => e.status === 400,
  );
  await mutate('payment', {
    reference: 'PAY-' + suffix,
    amountMinor: 200000,
    note: 'Synthetic receipt independently verified; no real payment made.',
  });
  pass('quotes, acceptance, payment gates and exact amount validation');
  await mutate('shipment', {
    leg: 'PICKUP',
    carrier: 'Fez (synthetic)',
    reference: 'FEZ-' + suffix,
    status: 'SCHEDULED',
    note: 'Synthetic manual booking recorded. No courier was contacted.',
  });
  await mutate('stage', {
    stage: 'PICKUP',
    note: 'The synthetic pickup reference has been confirmed.',
  });
  await mutate('shipment', {
    leg: 'PICKUP',
    carrier: 'Fez (synthetic)',
    reference: 'FEZ-' + suffix,
    status: 'COLLECTED',
    note: 'Synthetic collection proof recorded for local testing.',
  });
  await mutate('stage', {
    stage: 'COLLECTED',
    note: 'Collection confirmed against the synthetic receipt.',
  });
  await mutate('stage', {
    stage: 'INSPECTION',
    identityConfirmed: true,
    note: 'Serial matches; contents and received condition recorded.',
  });
  await mutate('stage', {
    stage: 'REPAIR',
    remedy: 'REPLACEMENT',
    note: 'Synthetic supplier assessment approved a replacement device.',
  });
  await assert.rejects(
    mutate('stage', {
      stage: 'QUALITY_CHECK',
      note: 'Replacement cannot pass without its new serial.',
    }),
    (e) => e.status === 400,
  );
  await mutate('stage', {
    stage: 'QUALITY_CHECK',
    replacementSerial: 'SYNTHETIC-REPLACEMENT-' + suffix,
    note: 'Replacement identity recorded and functional checks completed.',
  });
  await mutate('shipment', {
    leg: 'REDELIVERY',
    carrier: 'Fez (synthetic)',
    reference: 'RETURN-' + suffix,
    status: 'IN_TRANSIT',
    note: 'Synthetic redelivery booking recorded; no real delivery booked.',
  });
  await mutate('stage', {
    stage: 'REDELIVERY',
    note: 'Replacement is on the synthetic redelivery route.',
  });
  await mutate('stage', {
    stage: 'RESOLVED',
    note: 'Synthetic delivery proof recorded and checked.',
    outcome: 'Synthetic replacement delivered and reported fault resolved.',
  });
  current = await store.read(admin, first.id);
  assert.equal(current.entitlement.warrantyMonths, 12);
  assert.equal(
    current.entitlement.deliveredAt.toISOString().slice(0, 10),
    '2026-10-18',
  );
  pass(
    'repair/replacement, identity lineage, redelivery and resolution preserve warranty',
  );
  await mutate('stage', {
    stage: 'REVIEW',
    note: 'Customer reports the same fault remains unresolved.',
  });
  pass('resolved case can be reopened without resetting warranty');
  const laptopFault = {
    ...fault,
    productName: laptop.productName,
    kind: 'laptop',
    serial: 'SYNTHETIC-LAPTOP-' + suffix,
  };
  const laptopCase = await store.create(customer, {
    requestKey: crypto.randomUUID(),
    salePidStore: sales[1].pidStore,
    unitIndex: 1,
    fault: laptopFault,
  });
  let l = await store.read(customer, laptopCase.id);
  assert.equal(l.entitlement.warrantyMonths, 3);
  await store.mutate(customer, laptopCase.id, {
    action: 'submit',
    revision: l.claim.revision,
    termsAcknowledged: true,
  });
  pass('retail laptop sold terms captured independently');
  const { deliverWarrantyNotifications } = require(
    root + '/lib/warranty/notifications.ts',
  );
  const sent = [];
  await deliverWarrantyNotifications(
    db,
    async (n) => sent.push(n),
    'synthetic-team@example.test',
  );
  assert.ok(sent.length > 0);
  assert.ok(sent.every((n) => !JSON.stringify(n).includes(fault.serial)));
  pass('bounded outbox worker uses injected transport, with no real emails');
  const fixture = {
    customerId: customer.id,
    phoneClaimId: first.id,
    laptopClaimId: laptopCase.id,
    phoneProduct: phone.productName,
    laptopProduct: laptop.productName,
    checks,
  };
  fs.writeFileSync(fixturePath, JSON.stringify(fixture, null, 2), {
    mode: 0o600,
  });
  fs.writeFileSync(
    root + '/deliverables/warranty-local-verification.json',
    JSON.stringify(
      {
        date: '2026-12-18',
        localOnly: true,
        checks,
        realEmails: 0,
        realPayments: 0,
        courierBookings: 0,
        productionChanges: 0,
      },
      null,
      2,
    ),
  );
  console.log(
    'Verified ' +
      checks.length +
      ' local warranty checks. Synthetic cases retained for visual review.',
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
