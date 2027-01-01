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
  const reference = 'LOCAL-EXTERNAL-' + Date.now();
  await db.shipping_only.create({
    data: {
      pidShippingOnly: reference,
      pidUser,
      shippingName: 'Synthetic nominated-shipper handover',
      shippingTo: country.pidCountry,
      shippingPlan: air.pidShippingPlan,
      status: 'request-received',
    },
  });
  workspaceId = (
    await initializeWarehouse(db, warehouse, 'SHIPPING_ONLY', reference)
  ).id;
  await assert.rejects(
    () =>
      act({ ...warehouse, canEdit: false }, 'save_receipt', { receipt: {} }),
    /role/,
  );
  await act(warehouse, 'save_receipt', {
    receipt: {
      supplier: 'Synthetic supplier',
      tracking: 'LOCAL-EXT-PARCEL',
      lines: [
        {
          name: 'Charging cables',
          received: '50',
          accepted: '50',
          note: 'Quantity and connectors checked.',
        },
      ],
    },
  });
  let snapshot = await read(),
    receipt = snapshot.document.receipts[0];
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aP1sAAAAASUVORK5CYII=',
    'base64',
  );
  await uploadWarehousePhoto(
    db,
    warehouse,
    workspaceId,
    receipt.id,
    new Request('http://localhost/photo', {
      method: 'POST',
      headers: { 'x-revision': String(snapshot.revision) },
      body: png,
    }),
  );
  await act(warehouse, 'publish_receipt', { receiptId: receipt.id });
  receipt = (await read()).document.receipts[0];
  await act(customer, 'confirm_receipt', {
    receiptId: receipt.id,
    receiptRevision: receipt.revision,
  });
  await act(warehouse, 'confirm_all_received', {
    note: 'All declared parcels have arrived and customer confirmation is recorded.',
  });
  await act(warehouse, 'save_dispatch', {
    dispatch: {
      method: 'EXTERNAL',
      planId: null,
      unit: 'KG',
      measurement: '2',
      allocations: [
        { receiptId: receipt.id, lineId: receipt.lines[0].id, quantity: '50' },
      ],
      shipper: 'Synthetic nominated carrier',
      destination: 'Synthetic China address',
      tracking: '',
      note: 'Customer requested forwarding to another shipper.',
    },
  });
  let dispatch = (await read()).document.dispatches[0];
  const initialFees = await readWarehouseFees(db);
  const savedFees = await saveWarehouseFees(db, owner, {
    ...initialFees,
    consolidationRmb: '5',
    checkingRmb: '3',
  });
  try {
    await assert.rejects(
      () =>
        act(reviewer, 'quote_dispatch', {
          dispatchId: dispatch.id,
          lines: [],
          feeSettingsRevision: savedFees.revision,
          eligibilityConfirmed: true,
        }),
      /warehouse manager/,
    );
    await assert.rejects(
      () =>
        act(reviewer, 'set_forwarding_cost', {
          dispatchId: dispatch.id,
          forwardingRmb: '12',
        }),
      /role/,
    );
    await assert.rejects(
      () =>
        act(customer, 'set_forwarding_cost', {
          dispatchId: dispatch.id,
          forwardingRmb: '12',
        }),
      /role/,
    );
    await act(warehouse, 'set_forwarding_cost', {
      dispatchId: dispatch.id,
      forwardingRmb: '12',
    });
    assert.equal((await read()).document.dispatches[0].forwardingRmb, '12');
    await assert.rejects(
      () =>
        act(reviewer, 'quote_dispatch', {
          dispatchId: dispatch.id,
          lines: [],
          feeSettingsRevision: initialFees.revision,
          eligibilityConfirmed: true,
        }),
      /settings changed/,
    );
    await act(warehouse, 'issue_dispatch', {
      dispatchId: dispatch.id,
    });
    const quote = (await read()).document.dispatches[0].quote;
    assert.equal(quote.totalRmb, '20.00');
    assert.deepEqual(
      quote.lines.map((line) => line.unitRmb),
      ['5.0000', '3.0000', '12'],
    );
    await assert.rejects(
      () =>
        act(warehouse, 'set_forwarding_cost', {
          dispatchId: dispatch.id,
          forwardingRmb: '25',
        }),
      /draft/,
    );
  } finally {
    const current = await readWarehouseFees(db);
    await saveWarehouseFees(db, owner, {
      ...initialFees,
      revision: current.revision,
    });
  }
  assert.equal(
    (await read()).document.dispatches[0].quote.totalRmb,
    '20.00',
    'Later settings changes must not rewrite issued quotes',
  );
  dispatch = (await read()).document.dispatches[0];
  await act(customer, 'accept_dispatch', {
    dispatchId: dispatch.id,
    quoteId: dispatch.quote.id,
  });
  await assert.rejects(
    () =>
      act(warehouse, 'dispatch', {
        dispatchId: dispatch.id,
        tracking: 'LOCAL-EXT-HANDOVER',
      }),
    /invoice/,
  );
  const beforePayments = await db.payments.count(),
    invoiceId = 'LOCAL-EXT-INV-' + Date.now(),
    quote = dispatch.quote;
  await db.$executeRaw`INSERT INTO invoices(pidInvoice,invoiceNumber,pidUser,currency,subtotal,grandTotal,amountPaid,balanceDue,status,notes,createdAt,updatedAt) VALUES(${invoiceId},${invoiceId},${pidUser},'NGN',${quote.totalNgn},${quote.totalNgn},${quote.totalNgn},0,'PAID',${'WAREHOUSE_QUOTE:' + quote.id},NOW(3),NOW(3))`;
  await db.$executeRaw`INSERT INTO warehouse_invoice_links(invoiceId,workspaceId,dispatchId,quoteId) VALUES(${invoiceId},${workspaceId},${dispatch.id},${quote.id})`;
  await act(reviewer, 'link_invoice', { dispatchId: dispatch.id, invoiceId });
  await act(warehouse, 'dispatch', {
    dispatchId: dispatch.id,
    tracking: 'LOCAL-EXT-HANDOVER',
  });
  assert.equal((await read()).originStatus, 'handed-to-shipper');
  assert.equal(
    (await initializeWarehouse(db, warehouse, 'SHIPPING_ONLY', reference)).id,
    workspaceId,
    'Reopening a closed existing record must remain possible',
  );
  await assert.rejects(
    () => act(warehouse, 'save_receipt', { receipt: {} }),
    /closed/,
  );
  await assert.rejects(
    () =>
      uploadWarehousePhoto(
        db,
        warehouse,
        workspaceId,
        receipt.id,
        new Request('http://localhost/photo', { method: 'POST', body: png }),
      ),
    /closed/,
  );
  assert.equal(
    (await store.read(customer, workspaceId)).document.receipts[0].published,
    true,
  );
  assert.equal(await db.payments.count(), beforePayments);
  console.log(
    'PASS: read-only role denial; explicit external-shipper quote; payment required before handover; exact paid invoice; handed-to-shipper terminal status; closed records reopen read-only; no duplicate payment. Local database and stubbed storage only.',
  );
})()
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
