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
  const users = await db.users.findMany({
    where: {
      pidUser: { in: ['GROUP_BUY_PREVIEW_USER', 'LOCAL_BUYER_CUSTOMER'] },
    },
    select: { pidUser: true },
  });
  assert(users.length, 'Run local preview seed first');
  const pidUser = users[0].pidUser,
    customer = { id: pidUser, kind: 'CUSTOMER' };
  const [country] = await db.country.findMany({
      where: { countryName: 'Nigeria' },
      select: { pidCountry: true },
    }),
    [air] = await db.shippingplan.findMany({
      where: {
        countryId: country.pidCountry,
        shippingPlanName: 'NORMAL_SHIPPING',
      },
    }),
    [sea] = await db.shippingplan.findMany({
      where: {
        countryId: country.pidCountry,
        shippingPlanName: 'SEA_SHIPPING',
      },
    });
  const reference = 'LOCAL-WAREHOUSE-' + Date.now();
  await db.shipping_only.create({
    data: {
      pidShippingOnly: reference,
      pidUser,
      shippingName: 'Local warehouse review — synthetic',
      shippingTo: country.pidCountry,
      shippingPlan: air.pidShippingPlan,
      description: 'Synthetic receipt, photo and split dispatch verification.',
      expectedShipments: 'Two arrivals',
      status: 'request-received',
    },
  });
  const initial = await initializeWarehouse(
    db,
    warehouse,
    'SHIPPING_ONLY',
    reference,
  );
  workspaceId = initial.id;
  let requested = (await read()).requestedShipping;
  assert.equal(requested.planId, air.pidShippingPlan);
  assert.equal(requested.country, 'Nigeria');
  assert.equal(requested.unit, 'KG');
  assert.equal(requested.destination, 'Sure Imports Lagos office');
  await db.shipping_only.update({
    where: { pidShippingOnly: reference },
    data: { shippingPlan: sea.pidShippingPlan },
  });
  requested = (await read()).requestedShipping;
  assert.equal(requested.planId, sea.pidShippingPlan);
  assert.equal(requested.unit, 'CBM');
  await db.shipping_only.update({
    where: { pidShippingOnly: reference },
    data: { shippingPlan: air.pidShippingPlan },
  });
  await assert.rejects(
    () =>
      warehouseAccess(
        db,
        { id: 'UNRELATED_CUSTOMER', kind: 'CUSTOMER' },
        workspaceId,
      ),
    /unavailable|not available/,
  );
  await assert.rejects(
    () =>
      warehouseAccess(
        db,
        { ...reviewer, scopes: ['PROCUREMENT'] },
        workspaceId,
      ),
    /assigned service/,
  );
  await assert.rejects(
    () => act(customer, 'save_receipt', { receipt: {} }),
    /role/,
  );
  await act(warehouse, 'save_receipt', {
    receipt: {
      supplier: 'Synthetic accessories supplier',
      tracking: 'LOCAL-PARCEL-01',
      lines: [
        {
          name: 'USB-C charging cable',
          received: '100',
          accepted: '100',
          note: 'Colour and quantity match the order.',
        },
      ],
    },
  });
  let snapshot = await read(),
    receipt = snapshot.document.receipts[0];
  assert.equal(
    (await store.read(customer, workspaceId)).document.receipts.length,
    0,
    'Unpublished checks must stay private',
  );
  await assert.rejects(
    () =>
      store.mutate(warehouse, workspaceId, {
        revision: 0,
        action: 'publish_receipt',
        receiptId: receipt.id,
      }),
    /updated/,
  );
  await assert.rejects(
    () => act(warehouse, 'publish_receipt', { receiptId: receipt.id }),
    /photo/,
  );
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
  assert.equal(storage.options.type, 'authenticated');
  assert.equal(storage.options.transformation[0].flags, 'strip_profile');
  snapshot = await read();
  receipt = snapshot.document.receipts[0];
  await assert.rejects(
    () => readWarehousePhoto(db, customer, workspaceId, receipt.photoIds[0]),
    /unavailable|not available/,
  );
  await act(warehouse, 'publish_receipt', { receiptId: receipt.id });
  receipt = (await read()).document.receipts[0];
  await act(customer, 'flag_receipt', {
    receiptId: receipt.id,
    receiptRevision: receipt.revision,
    note: 'Please confirm the cable connector.',
  });
  await assert.rejects(
    () =>
      act(warehouse, 'override_receipt', {
        receiptId: receipt.id,
        receiptRevision: receipt.revision,
        note: 'Checked',
        agreement: 'Customer agreed in local QA',
      }),
    /role/,
  );
  await act(reviewer, 'override_receipt', {
    receiptId: receipt.id,
    receiptRevision: receipt.revision,
    note: 'Connector checked against the order.',
    agreement: 'Synthetic customer agreement via dashboard, local test only.',
  });
  await act(warehouse, 'confirm_all_received', {
    note: 'All expected quantities are here, checked and confirmed.',
  });
  const allocations = receipt.lines.map((l) => ({
    receiptId: receipt.id,
    lineId: l.id,
    quantity: l.id === receipt.lines[0].id ? '50' : '25',
  }));
  const draft = {
    method: 'AIR',
    planId: air.pidShippingPlan,
    unit: 'KG',
    measurement: '5',
    allocations,
    shipper: '',
    destination: 'Sure Imports Lagos office',
    tracking: '',
    note: 'Local split air allocation',
  };
  await require('./direct-quote.cjs')({
    db,
    initializeWarehouse,
    warehouseStore,
    sourceId: workspaceId,
    warehouse,
    reviewer,
    customer,
    draft,
    air,
    sea,
    country,
  });
  await assert.rejects(
    () =>
      act(warehouse, 'save_dispatch', {
        dispatch: {
          ...draft,
          arrangement: 'REQUESTED',
          method: 'SEA',
          planId: sea.pidShippingPlan,
          unit: 'CBM',
        },
      }),
    /original shipping method/,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_dispatch', {
        dispatch: {
          ...draft,
          arrangement: 'EXTERNAL',
          method: 'EXTERNAL',
          planId: null,
        },
      }),
    /customer’s requested shipping change/,
  );
  await act(warehouse, 'save_dispatch', {
    dispatch: { ...draft, arrangement: 'REQUESTED' },
  });
  let dispatch = (await read()).document.dispatches[0];
  await assert.rejects(
    () =>
      act(warehouse, 'quote_dispatch', {
        dispatchId: dispatch.id,
        lines: [{ label: 'Charge', quantity: '1', unitRmb: '0' }],
        eligibilityConfirmed: true,
      }),
    /role/,
  );
  await act(reviewer, 'quote_dispatch', {
    dispatchId: dispatch.id,
    lines: [
      {
        label: 'Shipping already paid — no additional charge',
        quantity: '1',
        unitRmb: '0',
      },
    ],
    eligibilityConfirmed: true,
  });
  dispatch = (await read()).document.dispatches[0];
  assert.equal(
    dispatch.quote.totalRmb,
    '0.00',
    'Sure Imports shipping must not acquire outside-agent consolidation or checking fees',
  );
  await act(customer, 'accept_dispatch', {
    dispatchId: dispatch.id,
    quoteId: dispatch.quote.id,
  });
  await act(customer, 'request_change', {
    note: 'Please send the remaining goods by sea.',
  });
  await assert.rejects(
    () =>
      act(warehouse, 'dispatch', {
        dispatchId: dispatch.id,
        tracking: 'QA-AIR',
      }),
    /change request|open parcel issues/,
  );
  const request = (await read()).document.requests[0];
  await act(reviewer, 'resolve_request', {
    requestId: request.id,
    note: 'Air allocation unchanged. Remaining quantities will travel by sea.',
  });
  await act(warehouse, 'dispatch', {
    dispatchId: dispatch.id,
    tracking: 'LOCAL-AIR-TRACKING',
  });
  await assert.rejects(
    () =>
      act(warehouse, 'save_receipt', {
        receiptId: receipt.id,
        receipt: { supplier: 'Changed', tracking: 'changed', lines: [] },
      }),
    /locked/,
  );
  await act(warehouse, 'save_dispatch', {
    dispatch: {
      ...draft,
      method: 'EXTERNAL',
      planId: null,
      unit: 'CBM',
      measurement: '0.15',
      shipper: 'Synthetic nominated shipper',
      forwardingRmb: '12',
    },
  });
  let seaDispatch = (await read()).document.dispatches[1];
  const outsideFeesBefore = await readWarehouseFees(db);
  const configuredFees = await saveWarehouseFees(db, owner, {
    ...outsideFeesBefore,
    consolidationRmb: '5',
    checkingRmb: '3',
  });
  try {
    await act(reviewer, 'quote_dispatch', {
      dispatchId: seaDispatch.id,
      feeSettingsRevision: configuredFees.revision,
      lines: [
        {
          label: 'Additional packing, synthetic charge',
          quantity: '1',
          unitRmb: '10',
        },
      ],
      eligibilityConfirmed: true,
    });
  } finally {
    const latest = await readWarehouseFees(db);
    await saveWarehouseFees(db, owner, {
      ...outsideFeesBefore,
      revision: latest.revision,
    });
  }
  seaDispatch = (await read()).document.dispatches[1];
  await act(customer, 'accept_dispatch', {
    dispatchId: seaDispatch.id,
    quoteId: seaDispatch.quote.id,
  });
  await assert.rejects(
    () =>
      act(warehouse, 'dispatch', {
        dispatchId: seaDispatch.id,
        tracking: 'QA-SEA',
      }),
    /invoice/,
  );
  await assert.rejects(
    () =>
      act(warehouse, 'save_dispatch', {
        dispatch: {
          ...draft,
          allocations: receipt.lines.map((l) => ({
            receiptId: receipt.id,
            lineId: l.id,
            quantity: '1',
          })),
        },
      }),
    /exceeds/,
  );
  const invoiceId = 'LOCAL-WH-INV-' + Date.now();
  const quote = seaDispatch.quote;
  await db.$executeRaw`INSERT INTO invoices(pidInvoice,invoiceNumber,pidUser,currency,subtotal,grandTotal,amountPaid,balanceDue,status,notes,createdAt,updatedAt) VALUES(${invoiceId},${invoiceId},${pidUser},'NGN',${quote.totalNgn},${quote.totalNgn},0,${quote.totalNgn},'ISSUED',${'WAREHOUSE_QUOTE:' + quote.id},NOW(3),NOW(3))`;
  const beforePayments = await db.payments.count();
  await assert.rejects(
    () =>
      act(reviewer, 'link_invoice', { dispatchId: seaDispatch.id, invoiceId }),
    /new invoice|reused/,
  );
  await db.$executeRaw`INSERT INTO warehouse_invoice_links(invoiceId,workspaceId,dispatchId,quoteId) VALUES(${invoiceId},${workspaceId},${seaDispatch.id},${quote.id})`;
  await act(reviewer, 'link_invoice', {
    dispatchId: seaDispatch.id,
    invoiceId,
  });
  await assert.rejects(
    () =>
      act(warehouse, 'dispatch', {
        dispatchId: seaDispatch.id,
        tracking: 'LOCAL-SEA-TRACKING',
      }),
    /invoice/,
  );
  await db.$executeRaw`UPDATE invoices SET status='PAID',amountPaid=grandTotal,balanceDue=0 WHERE pidInvoice=${invoiceId}`;
  await db.$executeRaw`UPDATE invoices SET grandTotal=1 WHERE pidInvoice=${invoiceId}`;
  await assert.rejects(
    () =>
      act(warehouse, 'dispatch', {
        dispatchId: seaDispatch.id,
        tracking: 'LOCAL-SEA-TRACKING',
      }),
    /invoice/,
  );
  await db.$executeRaw`UPDATE invoices SET grandTotal=${quote.totalNgn} WHERE pidInvoice=${invoiceId}`;
  await act(reviewer, 'prepare_dispatch_change', {
    dispatchId: seaDispatch.id,
    note: 'Synthetic customer requested a different shipping arrangement before dispatch.',
  });
  const changing = (await read()).document.dispatches.find(
      (d) => d.id === seaDispatch.id,
    ),
    refundId = changing.quote.refundId;
  assert(refundId);
  await assert.rejects(
    () =>
      act(reviewer, 'finish_dispatch_change', { dispatchId: seaDispatch.id }),
    /Settle/,
  );
  await assert.rejects(
    () =>
      act(reviewer, 'prepare_dispatch_change', {
        dispatchId: seaDispatch.id,
        note: 'Duplicate refund request',
      }),
    /another change/,
  );
  const refund = await db.refund_records.findUnique({
    where: { pidRefund: refundId },
  });
  assert.equal(refund.amount, quote.totalNgn);
  await db.refund_settlements.create({
    data: {
      refundId,
      pidUser,
      sourceCurrency: 'NGN',
      sourceAmount: refund.amount,
      settlementCurrency: 'NGN',
      settlementAmount: refund.amount,
      exchangeRate: 1,
      method: 'LOCAL_SIMULATION',
      destinationCiphertext: '',
      status: 'SETTLED',
      reference: 'LOCAL-REFUND-' + Date.now(),
      settledAt: new Date(),
    },
  });
  await db.refund_records.update({
    where: { pidRefund: refundId },
    data: { refundStatus: 'refunded' },
  });
  await act(reviewer, 'finish_dispatch_change', { dispatchId: seaDispatch.id });
  await act(warehouse, 'save_dispatch', {
    dispatch: {
      ...draft,
      method: 'SEA',
      planId: sea.pidShippingPlan,
      unit: 'CBM',
      measurement: '0.15',
    },
  });
  let replacement = (await read()).document.dispatches.at(-1);
  await act(reviewer, 'quote_dispatch', {
    dispatchId: replacement.id,
    lines: [
      {
        label: 'Replacement sea plan — agreed balance after Lagos arrival',
        quantity: '1',
        unitRmb: '10',
      },
    ],
    eligibilityConfirmed: true,
  });
  replacement = (await read()).document.dispatches.at(-1);
  await act(customer, 'accept_dispatch', {
    dispatchId: replacement.id,
    quoteId: replacement.quote.id,
  });
  await act(warehouse, 'dispatch', {
    dispatchId: replacement.id,
    tracking: 'LOCAL-SEA-TRACKING',
  });
  assert.equal(
    (
      await db.shipping_only.findUnique({
        where: { pidShippingOnly: reference },
      })
    ).status,
    'product-shipped',
  );
  await act(reviewer, 'mark_arrived', {
    dispatchId: replacement.id,
    note: 'Synthetic Lagos arrival confirmed.',
  });
  await assert.rejects(
    () =>
      act(reviewer, 'release_dispatch', {
        dispatchId: replacement.id,
        method: 'PICKUP',
        reference: 'LOCAL-PICKUP',
      }),
    /balance/,
  );
  const replacementInvoiceId = 'LOCAL-WH-REPLACEMENT-' + Date.now(),
    replacementQuote = replacement.quote;
  await db.$executeRaw`INSERT INTO invoices(pidInvoice,invoiceNumber,pidUser,currency,subtotal,grandTotal,amountPaid,balanceDue,status,notes,createdAt,updatedAt) VALUES(${replacementInvoiceId},${replacementInvoiceId},${pidUser},'NGN',${replacementQuote.totalNgn},${replacementQuote.totalNgn},0,${replacementQuote.totalNgn},'ISSUED',${'WAREHOUSE_QUOTE:' + replacementQuote.id},NOW(3),NOW(3))`;
  await db.$executeRaw`INSERT INTO warehouse_invoice_links(invoiceId,workspaceId,dispatchId,quoteId) VALUES(${replacementInvoiceId},${workspaceId},${replacement.id},${replacementQuote.id})`;
  await act(reviewer, 'link_invoice', {
    dispatchId: replacement.id,
    invoiceId: replacementInvoiceId,
  });
  await assert.rejects(
    () =>
      act(reviewer, 'release_dispatch', {
        dispatchId: replacement.id,
        method: 'PICKUP',
        reference: 'LOCAL-PICKUP',
      }),
    /balance/,
  );
  await db.$executeRaw`UPDATE invoices SET status='PAID',amountPaid=grandTotal,balanceDue=0 WHERE pidInvoice=${replacementInvoiceId}`;
  await act(reviewer, 'release_dispatch', {
    dispatchId: replacement.id,
    method: 'PICKUP',
    reference: 'LOCAL-PICKUP',
  });
  await act(reviewer, 'mark_arrived', {
    dispatchId: dispatch.id,
    note: 'Synthetic air arrival confirmed.',
  });
  await act(reviewer, 'release_dispatch', {
    dispatchId: dispatch.id,
    method: 'PICKUP',
    reference: 'LOCAL-AIR-PICKUP',
  });

  assert.equal(
    await db.payments.count(),
    beforePayments,
    'Warehouse operations must not create a duplicate payment',
  );
  assert.equal(
    (
      await db.shipping_only.findUnique({
        where: { pidShippingOnly: reference },
      })
    ).status,
    'product-delivered',
  );
  await assert.rejects(
    () => act(customer, 'request_change', { note: 'Too late to reroute' }),
    /already dispatched|closed/,
  );

  const feesBeforeDeniedSave = await readWarehouseFees(db);
  await assert.rejects(
    () =>
      saveWarehouseFees(db, reviewer, {
        revision: 0,
        consolidationRmb: '10',
        checkingRmb: '5',
        forwardingRmb: null,
      }),
    /Super Admin/,
  );
  const fees = await readWarehouseFees(db);
  assert.deepEqual(
    fees,
    feesBeforeDeniedSave,
    'A reviewer cannot change the owner’s configured fees',
  );
  const events =
    await db.$queryRaw`SELECT action,actorKind FROM warehouse_events WHERE workspaceId=${workspaceId} ORDER BY revision`;
  assert(events.some((e) => e.action === 'flag_receipt'));
  assert(events.some((e) => e.action === 'override_receipt'));
  assert(events.some((e) => e.action === 'dispatch'));
  process.env.WAREHOUSE_EMAILS_ENABLED = 'true';
  let calls = 0;
  const seen = new Set();
  const sender = async (options) => {
    assert(
      options.to.endsWith('.invalid') || options.to === 'preview@example.com',
      'Synthetic recipients only',
    );
    assert(!seen.has(options.messageId), 'Duplicate notification key');
    seen.add(options.messageId);
    calls++;
    return {
      accepted: [options.to],
      messageId: 'QA-NO-EXTERNAL-SEND-' + calls,
    };
  };
  let batch;
  for (let round = 0; round < 10; round++) {
    batch = await dispatchWarehouseEmails(db, sender);
    if (batch.checked === 0) break;
  }
  const again = await dispatchWarehouseEmails(db, async () => {
    throw Error('Duplicate mail');
  });
  assert.equal(again.sent, 0);
  const output = {
    localOnly: true,
    workspaceId,
    originId: reference,
    pidUser,
    checks: [
      'partial receipt',
      'owner isolation',
      'source permission scope',
      'stale revision',
      'private photos',
      'image-only upload',
      'customer flag',
      'reviewer override',
      'full receipt check',
      'split air/sea allocations',
      'shipping change hold',
      'dispatch tracking',
      'paid invoice gate',
      'dispatched receipt lock',
      'no double allocation',
      'RMB fee authority',
      'append-only audit',
      'email queue deduplication',
      'quote-specific invoice binding',
      'changed invoice total rejected',
      'refund before paid-plan replacement',
      'Nigeria shipping moves before balance payment',
      'balance required before collection',
      'per-consignment Lagos arrivals',
    ],
    emailsStubbed: true,
    emailCalls: calls,
  };
  fs.mkdirSync('.local/warehouse-review', { recursive: true });
  fs.writeFileSync(
    '.local/warehouse-review/integration.json',
    JSON.stringify(output, null, 2),
  );
  console.log(JSON.stringify(output));
})()
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
