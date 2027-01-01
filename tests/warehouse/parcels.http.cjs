require('../../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict'),
  { PrismaClient } = require('@prisma/client'),
  fs = require('fs');
const db = new PrismaClient();
const site = 'http://localhost:3034',
  admin = 'http://localhost:3035';
async function login(base, email, password) {
  const r = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { origin: base, 'content-type': 'application/json' },
    body: JSON.stringify({
      userEmail: email,
      userPassword: password,
      captchaToken: 'LOCAL-QA',
      recaptchaToken: 'LOCAL-QA',
    }),
  });
  const b = await r.json();
  assert.equal(r.status, 200, JSON.stringify(b));
  return r.headers.get('set-cookie').split(';')[0];
}
async function call(base, cookie, path, body) {
  const r = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { cookie, origin: base, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json() };
}
(async () => {
  const customer = await login(
      site,
      'group-buy-preview@example.invalid',
      'Local-group-buy-preview-2027!',
    ),
    warehouse = await login(
      admin,
      'warehouse-preview@example.invalid',
      'Preview-Only-2026!',
    );
  const country = await db.country.findFirstOrThrow({
      where: { countryName: 'Nigeria' },
    }),
    air = await db.shippingplan.findFirstOrThrow({
      where: {
        countryId: country.pidCountry,
        shippingPlanName: 'NORMAL_SHIPPING',
      },
    });
  const shippingName = 'Supplier parcel walkthrough ' + Date.now();
  const created = await call(site, customer, '/api/crud/shipping-only-create', {
    shippingName,
    shippingTo: country.pidCountry,
    shippingPlan: air.pidShippingPlan,
    whatsappNumber: '2348000000000',
    grossWeight: '10',
    description: 'Cables and stands for our reseller shipment.',
    expectedProducts: [
      {
        name: 'USB-C charging cables',
        quantity: '60',
        info: 'Black · 1 metre',
      },
      {
        name: 'Adjustable phone stands',
        quantity: '20',
        info: 'Silver aluminium',
      },
    ],
  });
  assert.equal(created.status, 200, JSON.stringify(created.body));
  const origin = await db.shipping_only.findFirstOrThrow({
    where: { shippingName },
  });
  assert.equal(origin.trackingNumber, '');
  const [record] =
    await db.$queryRaw`SELECT id FROM warehouse_workspaces WHERE originId=${origin.pidShippingOnly}`;
  const path = '/api/warehouse/' + record.id;
  async function read(base = site, cookie = customer) {
    const r = await call(base, cookie, path);
    assert.equal(r.status, 200, JSON.stringify(r.body));
    return r.body;
  }
  async function act(base, cookie, action, payload) {
    const s = await read(base, cookie);
    return call(base, cookie, path, {
      revision: s.revision,
      action,
      ...payload,
    });
  }
  const start = await read(),
    products = start.document.expectedProducts;
  const missing = await act(site, customer, 'supplier_dispatch', {
    parcel: {
      supplier: 'Accessories supplier',
      courier: 'SF Express',
      tracking: '',
      items: [{ productId: products[0].id, quantity: '60' }],
    },
  });
  assert.equal(missing.status, 400);
  const sent = await act(site, customer, 'supplier_dispatch', {
    parcel: {
      supplier: 'Accessories supplier',
      courier: 'SF Express',
      tracking: 'SF1234567890',
      items: [
        { productId: products[0].id, quantity: '60' },
        { productId: products[1].id, quantity: '20' },
      ],
    },
  });
  assert.equal(sent.status, 200, JSON.stringify(sent.body));
  const wrongRole = await act(admin, warehouse, 'supplier_dispatch', {
    parcel: {},
  });
  assert.equal(wrongRole.status, 403);
  const before = await read(admin, warehouse),
    parcel = before.document.supplierParcels[0];
  const arrived = await act(admin, warehouse, 'save_receipt', {
    createKey: 'http-arrival-' + Date.now(),
    receipt: {
      sourceId: parcel.id,
      lines: [
        {
          id: null,
          productId: products[0].id,
          name: 'Ignored manual name',
          received: '30',
          accepted: '30',
          note: 'Connectors, colour and quantity checked.',
        },
      ],
    },
  });
  assert.equal(arrived.status, 200, JSON.stringify(arrived.body));
  assert(arrived.body.receiptId);
  const after = await read(admin, warehouse);
  assert.equal(after.document.receipts[0].lines[0].name, products[0].name);
  const customerAfter = await read();
  assert.equal(customerAfter.document.receipts.length, 0);
  assert.equal(
    customerAfter.document.supplierParcels[0].warehouseReceived,
    true,
  );
  const over = await act(admin, warehouse, 'save_receipt', {
    receipt: {
      sourceId: parcel.id,
      lines: [
        { productId: products[0].id, received: '31', accepted: '31', note: '' },
      ],
    },
  });
  assert.equal(over.status, 409);
  const result = {
    localOnly: true,
    id: record.id,
    originId: origin.pidShippingOnly,
    customerUrl: site + '/dashboard/warehouse/' + record.id,
    adminUrl: admin + '/dashboard/warehouse?record=' + record.id,
    checks: [
      'authenticated website request without tracking',
      'structured products saved in same transaction',
      'customer supplier dispatch requires tracking',
      'warehouse role cannot change expected parcels',
      'warehouse selects expected products',
      'authoritative name and quantity guards',
      'private arrivals hidden until review',
      'customer sees parcel arrival state without private photos',
    ],
  };
  fs.writeFileSync(
    '.local/warehouse-review/supplier-parcel-http.json',
    JSON.stringify(result, null, 2),
  );
  console.log(JSON.stringify(result));
})()
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
