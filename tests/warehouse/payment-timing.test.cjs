const { test } = require('node:test');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
function load(name, deps = {}) {
  const result = {};
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(`lib/warehouse/${name}.ts`, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(result, (id) => deps[id] || require(id));
  return result;
}
const policy = load('policy'),
  projection = load('projection', { './policy': policy }),
  gate = load('invoice-gate', { './policy': policy });
function fixture() {
  const doc = policy.emptyWarehouseDocument();
  doc.receipts = [{ id: 'r', lines: [{ id: 'l', accepted: '50' }] }];
  const dispatch = {
    id: 'd',
    method: 'SEA',
    countryName: 'Nigeria',
    state: 'ACCEPTED',
    allocations: [{ receiptId: 'r', lineId: 'l', quantity: '50' }],
    quote: {
      invoiceId: 'i',
      totalRmb: '100.00',
      totalNgn: '23000.00',
      totalUsd: '14.29',
    },
  };
  doc.dispatches = [dispatch];
  const invoice = {
    pidInvoice: 'i',
    pidUser: 'u',
    status: 'ISSUED',
    currency: 'NGN',
    grandTotal: '23000.00',
    balanceDue: '23000.00',
  };
  return { doc, dispatch, invoice };
}
test('procurement balance remains available before dispatch, in transit and after arrival', () => {
  const { doc, dispatch, invoice } = fixture();
  for (const state of ['ACCEPTED', 'DISPATCHED']) {
    dispatch.state = state;
    assert.equal(
      projection.projectedWarehouseStatus(
        'PROCUREMENT',
        'approved',
        doc,
        [invoice],
        'u',
      ),
      'warehouse-balance-due',
    );
  }
  dispatch.arrivedAt = '2027-01-01';
  assert.equal(
    projection.projectedWarehouseStatus(
      'PROCUREMENT',
      'in-transit',
      doc,
      [invoice],
      'u',
    ),
    'warehouse-balance-due',
  );
  invoice.status = 'PAID';
  invoice.balanceDue = '0.00';
  assert.equal(
    projection.projectedWarehouseStatus(
      'PROCUREMENT',
      'warehouse-balance-due',
      doc,
      [invoice],
      'u',
    ),
    'ready-for-pickup',
  );
  dispatch.releaseMethod = 'PICKUP';
  assert.equal(
    projection.projectedWarehouseStatus(
      'PROCUREMENT',
      'ready-for-pickup',
      doc,
      [invoice],
      'u',
    ),
    'completed',
  );
});
test('paying procurement before arrival does not imply arrival or delivery', () => {
  const { doc, dispatch, invoice } = fixture();
  invoice.status = 'PAID';
  invoice.balanceDue = '0.00';
  assert.equal(
    projection.projectedWarehouseStatus(
      'PROCUREMENT',
      'warehouse-balance-due',
      doc,
      [invoice],
      'u',
    ),
    'approved',
  );
  dispatch.state = 'DISPATCHED';
  assert.equal(
    projection.projectedWarehouseStatus(
      'PROCUREMENT',
      'warehouse-balance-due',
      doc,
      [invoice],
      'u',
    ),
    'in-transit',
  );
});
test('invoice issue timing allows procurement before arrival and Nigeria shipping-only after arrival', async () => {
  const { doc, dispatch } = fixture();
  let kind = 'PROCUREMENT';
  const db = {
    $queryRaw: async () => [
      { originKind: kind, data: JSON.stringify(doc), dispatchId: 'd' },
    ],
  };
  assert.equal(await gate.assertWarehouseInvoiceIssuePolicy(db, 'i'), true);
  kind = 'SHIPPING_ONLY';
  await assert.rejects(
    () => gate.assertWarehouseInvoiceIssuePolicy(db, 'i'),
    /after Lagos arrival/,
  );
  dispatch.arrivedAt = '2027-01-01';
  assert.equal(await gate.assertWarehouseInvoiceIssuePolicy(db, 'i'), true);
  delete dispatch.arrivedAt;
  dispatch.method = 'EXTERNAL';
  assert.equal(await gate.assertWarehouseInvoiceIssuePolicy(db, 'i'), true);
});
test('partial receipt allocations do not become completed merely because one consignment is paid', () => {
  const { doc, dispatch, invoice } = fixture();
  dispatch.allocations[0].quantity = '25';
  dispatch.state = 'DISPATCHED';
  dispatch.arrivedAt = '2027-01-01';
  dispatch.releaseMethod = 'PICKUP';
  invoice.status = 'PAID';
  invoice.balanceDue = '0.00';
  assert.equal(
    projection.projectedWarehouseStatus(
      'PROCUREMENT',
      'in-transit',
      doc,
      [invoice],
      'u',
    ),
    'in-transit',
  );
});

test('one courier delivery cannot close an order with separate onward waybills', async () => {
  const gates = load('legacy-gates', {
    './policy': policy,
    './projection': projection,
  });
  const { doc, dispatch } = fixture();
  dispatch.state = 'DISPATCHED';
  dispatch.releaseMethod = 'WAYBILL';
  dispatch.releaseReference = 'WAYBILL-A';
  doc.dispatches.push({ ...dispatch, id: 'd2', releaseReference: 'WAYBILL-B' });
  const db = {
    $queryRaw: async () => [{ data: JSON.stringify(doc), pidUser: 'u' }],
  };
  await assert.rejects(
    () =>
      gates.assertLegacyWarehouseGate(
        db,
        'SHIPPING_ONLY',
        'local',
        'COMPLETE',
        true,
      ),
    /separate onward deliveries/,
  );
});
