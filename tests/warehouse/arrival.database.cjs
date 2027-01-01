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
  if (action === 'save_receipt' && payload.receipt?.lines?.length) {
    const r = await warehouseAccess(db, actor, workspaceId),
      receipt = payload.receipt;
    if (!r.document.expectedProducts?.length) {
      const customer = { id: r.pidUser, kind: 'CUSTOMER' };
      const products = receipt.lines.map((l) => ({
        name: l.name,
        quantity: l.received,
        info: '',
      }));
      if (products.some((p) => p.name === 'White cables'))
        products.push({ name: 'New chargers', quantity: '5', info: '' });
      await act(customer, 'save_expected_products', { products });
      const expected = (await warehouseAccess(db, actor, workspaceId)).document
        .expectedProducts;
      await act(customer, 'supplier_dispatch', {
        parcel: {
          supplier: receipt.supplier,
          courier: 'Synthetic courier',
          tracking: receipt.tracking,
          items: expected.map((p) => ({
            productId: p.id,
            quantity: p.quantity,
          })),
        },
      });
    }
    const doc = (await warehouseAccess(db, actor, workspaceId)).document;
    receipt.sourceId ||= doc.supplierParcels[0].id;
    for (const line of receipt.lines)
      line.productId ||= doc.expectedProducts.find(
        (p) => p.name === line.name,
      )?.id;
  }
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
    }),
    air = await db.shippingplan.findFirstOrThrow({
      where: {
        countryId: country.pidCountry,
        shippingPlanName: 'NORMAL_SHIPPING',
      },
    });
  const reference = 'LOCAL-PRODUCT-INSPECTIONS-' + Date.now();
  await db.shipping_only.create({
    data: {
      pidShippingOnly: reference,
      pidUser,
      shippingName: 'Independent product inspections',
      shippingTo: country.pidCountry,
      shippingPlan: air.pidShippingPlan,
      status: 'request-received',
    },
  });
  workspaceId = (
    await initializeWarehouse(db, customer, 'SHIPPING_ONLY', reference)
  ).id;
  await act(customer, 'save_expected_products', {
    products: [
      { name: 'USB-C cables', quantity: '100', info: 'Black' },
      { name: 'Phone stands', quantity: '50', info: 'Silver' },
    ],
  });
  let doc = (await read()).document;
  const [cables, stands] = doc.expectedProducts;
  await act(customer, 'supplier_dispatch', {
    parcel: {
      supplier: 'Accessories supplier',
      courier: 'SF Express',
      tracking: 'PRODUCT-PARCEL-' + Date.now(),
      items: [
        { productId: cables.id, quantity: '100' },
        { productId: stands.id, quantity: '50' },
      ],
    },
  });
  doc = (await read()).document;
  const parcel = doc.supplierParcels[0];
  function productInput(product, received, accepted = received) {
    return {
      sourceId: parcel.id,
      supplier: parcel.supplier,
      tracking: parcel.tracking,
      lines: [
        {
          id: null,
          productId: product.id,
          name: product.name,
          received,
          accepted,
          note: '',
        },
      ],
    };
  }
  const cableInput = productInput(cables, '30'),
    createKey = 'product-save-' + Date.now(),
    originalRevision = (await read()).revision;
  const created = await act(warehouse, 'save_receipt', {
    receipt: cableInput,
    createKey,
  });
  let cable = (await read()).document.receipts.find(
    (r) => r.id === created.receiptId,
  );
  assert.equal(cable.inspectionScope, 'PRODUCT');
  assert.equal(cable.lines.length, 1);
  const retry = await store.mutate(warehouse, workspaceId, {
    action: 'save_receipt',
    revision: originalRevision,
    receipt: cableInput,
    createKey,
  });
  assert.equal(retry.receiptId, cable.id);
  assert.equal(retry.existing, true);
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receipt: {
          ...cableInput,
          lines: [...cableInput.lines, ...productInput(stands, '20').lines],
        },
      }),
    /each received product separately/,
  );
  const standResult = await act(warehouse, 'save_receipt', {
    receipt: productInput(stands, '20', '18'),
    createKey: 'stand-' + Date.now(),
  });
  let stand = (await read()).document.receipts.find(
    (r) => r.id === standResult.receiptId,
  );
  assert.notEqual(stand.id, cable.id);
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aP1sAAAAASUVORK5CYII=',
    'base64',
  );
  async function photo(receiptId) {
    const before = await read();
    await uploadWarehousePhoto(
      db,
      warehouse,
      workspaceId,
      receiptId,
      new Request('http://localhost/photo', {
        method: 'POST',
        headers: { 'x-revision': String(before.revision) },
        body: png,
      }),
    );
    return (await read()).document.receipts
      .find((r) => r.id === receiptId)
      .photoIds.at(-1);
  }
  const cablePhoto = await photo(cable.id),
    standPhoto = await photo(stand.id);
  assert.notEqual(cablePhoto, standPhoto);
  const [cableAsset] =
    await db.$queryRaw`SELECT receiptId FROM warehouse_photos WHERE id=${cablePhoto}`;
  assert.equal(cableAsset.receiptId, cable.id);
  const [standAsset] =
    await db.$queryRaw`SELECT receiptId FROM warehouse_photos WHERE id=${standPhoto}`;
  assert.equal(standAsset.receiptId, stand.id);
  await act(warehouse, 'publish_receipt', { receiptId: cable.id });
  let visible = await store.read(customer, workspaceId);
  assert.equal(visible.document.receipts.length, 1);
  assert.deepEqual(visible.document.receipts[0].photoIds, [cablePhoto]);
  await assert.rejects(
    () => readWarehousePhoto(db, customer, workspaceId, standPhoto),
    /unavailable|not available/,
  );
  cable = (await read()).document.receipts.find((r) => r.id === cable.id);
  await act(customer, 'confirm_receipt', {
    receiptId: cable.id,
    receiptRevision: cable.revision,
  });
  await act(warehouse, 'publish_receipt', { receiptId: stand.id });
  stand = (await read()).document.receipts.find((r) => r.id === stand.id);
  await act(customer, 'flag_receipt', {
    receiptId: stand.id,
    receiptRevision: stand.revision,
    note: 'Two stands are damaged; please check.',
  });
  doc = (await read()).document;
  assert.equal(
    doc.receipts.find((r) => r.id === cable.id).review.state,
    'CONFIRMED',
  );
  assert.equal(
    doc.receipts.find((r) => r.id === stand.id).review.state,
    'FLAGGED',
  );
  const later = await act(warehouse, 'save_receipt', {
    receipt: productInput(cables, '30'),
    createKey: 'later-cables-' + Date.now(),
  });
  assert.notEqual(later.receiptId, cable.id);
  const laterPhoto = await photo(later.receiptId);
  assert.notEqual(laterPhoto, cablePhoto);
  doc = (await read()).document;
  assert.equal(
    doc.receipts.filter((r) => r.lines[0].productId === cables.id).length,
    2,
  );
  assert.equal(
    doc.receipts.find((r) => r.id === cable.id).review.state,
    'CONFIRMED',
  );
  assert.deepEqual(doc.receipts.find((r) => r.id === cable.id).photoIds, [
    cablePhoto,
  ]);
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', { receipt: productInput(cables, '50') }),
    /exceed|outstanding|sent/i,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receiptId: cable.id,
        receipt: { ...cableInput, lines: [...cable.lines, ...stand.lines] },
      }),
    /each received product separately/,
  );
  await assert.rejects(
    () => act(warehouse, 'confirm_all_received', { note: 'All received.' }),
    /expected|remaining|review|confirmed|waiting/i,
  );
  // Actual supplier overdelivery is an explicit, attributable exception, not a new order quantity.
  const overInput = productInput(cables, '50'),
    overKey = 'confirmed-overdelivery-' + Date.now();
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receipt: overInput,
        overageConfirmation: { confirmed: true, reason: '' },
      }),
    /why the supplier/,
  );
  const confirmation = {
    confirmed: true,
    reason: 'Supplier included ten additional cables; physical count checked.',
  };
  const overSaved = await act(warehouse, 'save_receipt', {
    receipt: overInput,
    createKey: overKey,
    overageConfirmation: confirmation,
  });
  doc = (await read()).document;
  const overReceipt = doc.receipts.find((r) => r.id === overSaved.receiptId);
  assert.equal(overReceipt.lines[0].overage.quantity, '10');
  assert.equal(overReceipt.lines[0].overage.by, warehouse.id);
  assert.equal(overReceipt.lines[0].overage.reason, confirmation.reason);
  assert.ok(overReceipt.lines[0].overage.at);
  assert.equal(
    doc.expectedProducts.find((p) => p.id === cables.id).quantity,
    '100',
  );
  assert.equal(
    doc.supplierParcels[0].items.find((p) => p.productId === cables.id)
      .quantity,
    '100',
  );
  const { parcelArrivalBalances } = load('lib/warehouse/parcels.ts');
  assert.equal(
    parcelArrivalBalances(doc, doc.supplierParcels[0]).find(
      (p) => p.productId === cables.id,
    ).complete,
    true,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', { receipt: productInput(cables, '1') }),
    /Confirm the extra quantity/,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receipt: overInput,
        createKey: overKey,
        overageConfirmation: { ...confirmation, reason: 'Changed explanation' },
      }),
    /already saved/,
  );
  await photo(overReceipt.id);
  await act(warehouse, 'publish_receipt', { receiptId: overReceipt.id });
  visible = await store.read(customer, workspaceId);
  const customerOver = visible.document.receipts.find(
    (r) => r.id === overReceipt.id,
  );
  assert.equal(customerOver.lines[0].overage.quantity, '10');
  assert.equal(customerOver.review.state, 'PENDING');
  // Procurement receipt syncing must also isolate products in a shared supplier parcel.
  const { syncProcurementReceipts } = load('lib/warehouse/procurement.ts');
  const orderId = 'LOCAL-PRODUCT-PROC-' + Date.now();
  await db.orders.create({
    data: {
      pidOrder: orderId,
      pidUser,
      orderName: 'Product receipt sync',
      destinationCountry: country.pidCountry,
      shippingPlan: air.pidShippingPlan,
      status: 'approved',
    },
  });
  const checkedAt = new Date().toISOString(),
    check = {
      received: '10',
      accepted: '10',
      issue: '',
      resolution: '',
      resolved: true,
      checkedAt,
    };
  const source = {
    source: [
      { id: 'p1', name: 'Phone A' },
      { id: 'p2', name: 'Phone B' },
    ],
    shipments: [
      {
        id: 'supplier-parcel',
        supplier: 'Supplier',
        tracking: 'PROC-SF',
        receipts: { p1: { ...check }, p2: { ...check } },
      },
    ],
  };
  await db.$transaction((tx) =>
    syncProcurementReceipts(tx, warehouse, orderId, source),
  );
  const [proc] =
    await db.$queryRaw`SELECT id,data FROM warehouse_workspaces WHERE originKind='PROCUREMENT' AND originId=${orderId}`;
  const procDoc = JSON.parse(proc.data);
  assert.equal(procDoc.receipts.length, 2);
  assert.ok(
    procDoc.receipts.every(
      (r) => r.lines.length === 1 && r.inspectionScope === 'PRODUCT',
    ),
  );
  // An update to one product must not reset another product's confirmation or photos.
  procDoc.receipts[0].photoIds = ['existing-photo-1'];
  procDoc.receipts[0].published = true;
  procDoc.receipts[0].review = {
    state: 'CONFIRMED',
    revision: procDoc.receipts[0].revision,
  };
  await db.$executeRaw`UPDATE warehouse_workspaces SET data=${JSON.stringify(procDoc)} WHERE id=${proc.id}`;
  source.shipments[0].receipts.p2.issue = 'Packaging checked again';
  await db.$transaction((tx) =>
    syncProcurementReceipts(tx, warehouse, orderId, source),
  );
  const [updated] =
    await db.$queryRaw`SELECT data FROM warehouse_workspaces WHERE id=${proc.id}`;
  const procUpdated = JSON.parse(updated.data);
  assert.equal(procUpdated.receipts[0].review.state, 'CONFIRMED');
  assert.deepEqual(procUpdated.receipts[0].photoIds, ['existing-photo-1']);
  assert.equal(
    procUpdated.receipts[1].lines[0].note,
    'Packaging checked again',
  );
  // Legacy grouped evidence stays attached to its existing record rather than guessed onto products.
  const legacy = {
    ...procUpdated.receipts[0],
    id: 'legacy-inspection-' + Date.now(),
    inspectionScope: undefined,
    lines: [...procUpdated.receipts[0].lines, ...procUpdated.receipts[1].lines],
    photoIds: ['legacy-photo'],
    published: true,
  };
  procUpdated.receipts = [legacy];
  await db.$executeRaw`UPDATE warehouse_workspaces SET data=${JSON.stringify(procUpdated)} WHERE id=${proc.id}`;
  source.shipments[0].receipts.p2.issue = 'Legacy correction';
  await db.$transaction((tx) =>
    syncProcurementReceipts(tx, warehouse, orderId, source),
  );
  const [keptLegacy] =
    await db.$queryRaw`SELECT data FROM warehouse_workspaces WHERE id=${proc.id}`;
  const legacyDoc = JSON.parse(keptLegacy.data);
  assert.equal(legacyDoc.receipts.length, 1);
  assert.equal(legacyDoc.receipts[0].id, legacy.id);
  assert.deepEqual(legacyDoc.receipts[0].photoIds, ['legacy-photo']);
  console.log(
    'PASS: per-product receipts and photos; separate partial arrivals; independent publication, confirmation and flags; duplicate retry protection; quantity limits; grouped creation denied; procurement product isolation; legacy evidence preserved; confirmed overdelivery audit and unchanged expected quantities. Isolated database and stubbed storage only.',
  );
})()
  .catch((error) => {
    console.error(error.stack);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
