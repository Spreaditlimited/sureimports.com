// Real database integration, isolated preview only; email and image storage are stubbed.
require('../../scripts/group-buy/local-db.cjs');
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  ts = require('typescript'),
  { Writable } = require('node:stream'),
  { PrismaClient } = require('@prisma/client');
const db = new PrismaClient(),
  cache = new Map();
const storage = { uploads: 0, options: null };
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const out = {};
  cache.set(file, out);
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(out, (id) => {
    if (id === 'server-only') return {};
    if (id === '@/lib/cloudinary/config')
      return {
        getCloudinary: () => ({
          uploader: {
            upload_stream: (options, callback) => {
              storage.options = options;
              return new Writable({
                write(chunk, encoding, done) {
                  done();
                },
                final(done) {
                  storage.uploads++;
                  callback(null, { public_id: options.public_id });
                  done();
                },
              });
            },
            destroy: async () => ({ result: 'ok' }),
          },
        }),
      };
    if (id === '@/lib/email/config/nodemailerConfig')
      return {
        default: {
          sendMail: async () => {
            throw Error('REAL EMAIL MUST NOT BE SENT');
          },
        },
      };
    if (id.startsWith('@/')) return load(path.resolve(id.slice(2) + '.ts'));
    if (id.startsWith('.'))
      return load(path.resolve(path.dirname(file), id + '.ts'));
    return require(id);
  });
  return out;
}
const { warehouseStore, initializeWarehouse, warehouseAccess } = load(
    'lib/warehouse/store.ts',
  ),
  { uploadWarehousePhoto, readWarehousePhoto } = load(
    'lib/warehouse/images.ts',
  ),
  { readWarehouseFees, saveWarehouseFees } = load('lib/warehouse/settings.ts'),
  { dispatchWarehouseEmails } = load('lib/warehouse/notifications.ts');
const warehouse = {
    id: 'LOCAL_WAREHOUSE_PREVIEW',
    kind: 'WAREHOUSE',
    scopes: ['PROCUREMENT', 'SHIPPING_ONLY'],
  },
  reviewer = {
    id: 'LOCAL_REVIEWER_PREVIEW',
    kind: 'REVIEWER',
    scopes: ['PROCUREMENT', 'SHIPPING_ONLY'],
  },
  owner = { ...reviewer, superadmin: true };
const store = warehouseStore(db);
let workspaceId;
async function act(actor, action, payload = {}) {
  const row = await warehouseAccess(db, actor, workspaceId);
  return store.mutate(actor, workspaceId, {
    revision: row.revision,
    action,
    ...payload,
  });
}
async function read() {
  return store.read(warehouse, workspaceId);
}
(async () => {
  const pidUser = 'GROUP_BUY_PREVIEW_USER',
    customer = { id: pidUser, kind: 'CUSTOMER' };
  const country = await db.country.findFirstOrThrow({
    where: { countryName: 'Nigeria' },
  });
  const air = await db.shippingplan.findFirstOrThrow({
    where: {
      countryId: country.pidCountry,
      shippingPlanName: 'NORMAL_SHIPPING',
    },
  });
  const ref = 'LOCAL-SUPPLIER-PARCELS-' + Date.now();
  await db.shipping_only.create({
    data: {
      pidShippingOnly: ref,
      pidUser,
      shippingName: 'Supplier parcel workflow',
      shippingTo: country.pidCountry,
      shippingPlan: air.pidShippingPlan,
      status: 'request-received',
      trackingNumber: '',
    },
  });
  await assert.rejects(
    () =>
      initializeWarehouse(
        db,
        { id: 'OTHER_CUSTOMER', kind: 'CUSTOMER' },
        'SHIPPING_ONLY',
        ref,
      ),
    /unavailable/,
  );
  workspaceId = (await initializeWarehouse(db, customer, 'SHIPPING_ONLY', ref))
    .id;
  assert.equal((await read()).document.supplierParcels, undefined);
  await assert.rejects(
    () =>
      act(warehouse, 'save_expected_products', {
        products: [{ name: 'Cable', quantity: '10', info: '' }],
      }),
    /Only the customer/,
  );
  for (const actor of [warehouse, reviewer, owner]) {
    for (const action of [
      'save_expected_products',
      'supplier_dispatch',
      'cancel_supplier_dispatch',
    ]) {
      await assert.rejects(
        () =>
          act(actor, action, {
            products: [{ name: 'Changed', quantity: '1', info: '' }],
            parcel: {},
            parcelId: 'not-owned',
          }),
        /Only the customer/,
      );
    }
  }
  await act(customer, 'save_expected_products', {
    products: [
      { name: 'USB-C cables', quantity: '100', info: 'Black, 1 metre' },
      { name: 'Phone stands', quantity: '50', info: 'Silver' },
    ],
  });
  let products = (await read()).document.expectedProducts;
  const parcel = {
    supplier: 'Supplier A',
    courier: 'SF Express',
    tracking: 'SF-123456789',
    items: [{ productId: products[0].id, quantity: '60' }],
  };
  await assert.rejects(
    () =>
      act(customer, 'supplier_dispatch', {
        parcel: { ...parcel, tracking: '' },
      }),
    /tracking/,
  );
  await assert.rejects(
    () =>
      act(customer, 'supplier_dispatch', {
        parcel: {
          ...parcel,
          items: [{ productId: products[0].id, quantity: '101' }],
        },
      }),
    /exceed/,
  );
  await assert.rejects(
    () =>
      act(customer, 'supplier_dispatch', {
        parcel: {
          ...parcel,
          items: [{ productId: 'foreign-product', quantity: '10' }],
        },
      }),
    /expected product/,
  );
  await act(customer, 'supplier_dispatch', { parcel });
  let snap = await read(),
    first = snap.document.supplierParcels[0];
  await assert.rejects(
    () =>
      act(customer, 'supplier_dispatch', {
        parcel: { ...parcel, tracking: 'sf 123456789' },
      }),
    /already belongs/,
  );
  await assert.rejects(
    () =>
      act(customer, 'save_expected_products', {
        products: products.map((p, i) => ({
          ...p,
          name: i === 0 ? 'Changed' : p.name,
        })),
      }),
    /locked/,
  );
  await act(customer, 'supplier_dispatch', {
    parcel: {
      ...parcel,
      tracking: 'SF-SECOND',
      items: [
        { productId: products[0].id, quantity: '40' },
        { productId: products[1].id, quantity: '50' },
      ],
    },
  });
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receipt: {
          supplier: 'manual',
          tracking: first.tracking,
          lines: [{ name: 'manual', received: '1', accepted: '1', note: '' }],
        },
      }),
    /expected supplier parcel/,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receipt: {
          sourceId: first.id,
          lines: [
            {
              productId: products[1].id,
              received: '1',
              accepted: '1',
              note: '',
            },
          ],
        },
      }),
    /recorded in this supplier parcel/,
  );
  await act(warehouse, 'save_receipt', {
    receipt: {
      sourceId: first.id,
      supplier: 'TAMPER',
      tracking: 'TAMPER',
      lines: [
        {
          id: null,
          productId: products[0].id,
          name: 'WRONG',
          received: '30',
          accepted: '30',
          note: '',
        },
      ],
    },
    createKey: 'partial-' + Date.now(),
  });
  snap = await read();
  let receipt = snap.document.receipts[0];
  assert.equal(receipt.supplier, first.supplier);
  assert.equal(receipt.tracking, first.tracking);
  assert.equal(receipt.lines[0].name, products[0].name);
  const customerView = await store.read(customer, workspaceId);
  assert.equal(customerView.document.receipts.length, 0);
  assert.equal(
    customerView.document.supplierParcels[0].warehouseReceived,
    true,
  );
  await assert.rejects(
    () => act(customer, 'cancel_supplier_dispatch', { parcelId: first.id }),
    /locked/,
  );
  await assert.rejects(
    () =>
      act(customer, 'supplier_dispatch', {
        parcelId: first.id,
        parcel: { ...parcel, tracking: 'CORRECTED' },
      }),
    /locked/,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receipt: {
          sourceId: first.id,
          lines: [
            {
              productId: products[0].id,
              received: '31',
              accepted: '31',
              note: '',
            },
          ],
        },
      }),
    /exceeds/,
  );
  await act(warehouse, 'save_receipt', {
    receipt: {
      sourceId: first.id,
      lines: [
        { productId: products[0].id, received: '30', accepted: '30', note: '' },
      ],
    },
  });
  await assert.rejects(
    () => act(warehouse, 'confirm_all_received', { note: 'checked' }),
    /waiting/,
  );
  // A parcel may be corrected or cancelled until the first warehouse arrival.
  const second = (await read()).document.supplierParcels[1];
  await act(customer, 'supplier_dispatch', {
    parcelId: second.id,
    parcel: { ...second, tracking: 'SF-CORRECTED' },
  });
  await act(customer, 'cancel_supplier_dispatch', { parcelId: second.id });
  assert.equal((await read()).document.supplierParcels.length, 1);
  await assert.rejects(
    () =>
      act(customer, 'report_parcel_issue', {
        tracking: 'UNMATCHED',
        note: 'A separate parcel needs checking.',
      }),
    /role/,
  );
  await act(warehouse, 'report_parcel_issue', {
    tracking: 'UNMATCHED123',
    note: 'Unexpected goods received under an unrecorded label. Goods held separately.',
  });
  const issue = (await read()).document.requests.find(
    (r) => r.kind === 'PARCEL_ISSUE',
  );
  assert(issue);
  assert.equal(issue.tracking, 'UNMATCHED123');
  await assert.rejects(
    () =>
      act(warehouse, 'resolve_request', {
        requestId: issue.id,
        note: 'Cannot self approve',
      }),
    /role/,
  );
  await act(reviewer, 'resolve_request', {
    requestId: issue.id,
    note: 'Customer and supplier contacted; the parcel is held separately pending corrected dispatch details.',
  });
  assert.match(
    (await read()).document.requests.find((r) => r.id === issue.id)
      .resolutionNote,
    /Customer and supplier/,
  );
  const events =
    await db.$queryRaw`SELECT action FROM warehouse_events WHERE workspaceId=${workspaceId}`;
  assert(events.some((e) => e.action === 'cancel_supplier_dispatch'));
  const notices =
    await db.$queryRaw`SELECT COUNT(*) n FROM warehouse_notifications WHERE workspaceId=${workspaceId}`;
  assert(Number(notices[0].n) > 0);
  console.log(
    JSON.stringify({
      localOnly: true,
      workspaceId,
      originId: ref,
      checks: [
        'initial request without tracking',
        'customer ownership',
        'role denial',
        'structured products',
        'partial supplier dispatch',
        'required tracking',
        'exact normalised duplicate prevention',
        'foreign product denial',
        'quantity limits',
        'authoritative product and supplier identity',
        'private arrival locks customer parcel edits',
        'partial receipts',
        'double-count prevention',
        'incomplete final check denied',
        'dispatch correction and cancellation audited',
        'staff notifications queued',
      ],
    }),
  );
})()
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
