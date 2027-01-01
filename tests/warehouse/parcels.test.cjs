const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  ts = require('typescript');
const cache = new Map();
function load(p) {
  p = path.resolve(p);
  if (cache.has(p)) return cache.get(p);
  const exports = {};
  cache.set(p, exports);
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(p, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(exports, (id) =>
    id.startsWith('.')
      ? load(path.resolve(path.dirname(p), id + '.ts'))
      : require(id),
  );
  return exports;
}
const {
  trackingKey,
  cleanExpectedProducts,
  validateParcel,
  parcelArrivalLine,
  assertExpectedGoodsReceived,
} = load('lib/warehouse/parcels.ts');
const { trackingCandidates } = load('lib/warehouse/scan.ts');
const products = [{ id: 'p1', name: 'Cable', quantity: '100', info: 'Black' }],
  parcel = {
    id: 'a',
    supplier: 'A',
    courier: 'SF',
    tracking: 'SF-123456',
    items: [{ productId: 'p1', quantity: '60' }],
  },
  doc = {
    version: 1,
    receipts: [],
    dispatches: [],
    requests: [],
    expectedProducts: products,
    supplierParcels: [parcel],
  };
test('tracking comparisons remove formatting without guessing OCR characters', () => {
  assert.equal(trackingKey(' sf-123 456 '), 'SF123456');
  assert.notEqual(trackingKey('SF-I23456'), trackingKey('SF-123456'));
});
test('expected products validate positive quantities, preserve IDs and reject foreign IDs', () => {
  assert.equal(
    cleanExpectedProducts([{ ...products[0] }], () => '', products)[0].id,
    'p1',
  );
  assert.throws(
    () =>
      cleanExpectedProducts([{ name: 'Cable', quantity: '0' }], () => 'new'),
    /greater/,
  );
  assert.throws(
    () =>
      cleanExpectedProducts(
        [{ ...products[0], id: 'other' }],
        () => '',
        products,
      ),
    /belonging/,
  );
});
test('parcel quantities cannot exceed outstanding expected products; tracking is unique across couriers', () => {
  assert.throws(
    () =>
      validateParcel(
        { ...parcel, id: 'b', courier: 'Other' },
        products,
        [parcel],
        doc,
      ),
    /already belongs/,
  );
  assert.throws(
    () =>
      validateParcel(
        {
          ...parcel,
          id: 'b',
          tracking: 'different',
          items: [{ productId: 'p1', quantity: '41' }],
        },
        products,
        [parcel],
        doc,
      ),
    /exceed/,
  );
});
test('partial arrivals are added up and editing excludes only the edited receipt', () => {
  const d = {
    ...doc,
    receipts: [
      {
        id: 'r',
        sourceId: 'a',
        lines: [{ productId: 'p1', received: '40', accepted: '40' }],
      },
    ],
  };
  assert.throws(() => parcelArrivalLine(d, parcel, 'p1', '21'), /exceeds/);
  assert.doesNotThrow(() => parcelArrivalLine(d, parcel, 'p1', '20'));
  assert.doesNotThrow(() => parcelArrivalLine(d, parcel, 'p1', '60', 'r'));
  assert.throws(() => parcelArrivalLine(d, parcel, 'foreign', '1'), /recorded/);
});
test('final receipt check requires every expected product and parcel', () => {
  assert.throws(() => assertExpectedGoodsReceived(doc), /waiting/);
  assert.doesNotThrow(() =>
    assertExpectedGoodsReceived({
      ...doc,
      expectedProducts: [{ ...products[0], quantity: '60' }],
      receipts: [
        {
          sourceId: 'a',
          lines: [{ productId: 'p1', received: '60', accepted: '60' }],
        },
      ],
    }),
  );
});
test('OCR candidates prefer recorded tracking but never auto-save or substitute lookalike characters', () => {
  assert.deepEqual(
    trackingCandidates('SF 123456\nQty 20', ['SF-123456'])[0],
    'SF-123456',
  );
  assert(!trackingCandidates('SF I23456', ['SF-123456']).includes('SF-123456'));
});

test('OCR never suggests a shorter recorded tracking number found inside another number', () => {
  assert(!trackingCandidates('991234567788', ['123456']).includes('123456'));
});

test('arrival choices hide fully received products using all physical receipts, independently of inspection outcome', () => {
  const { parcelArrivalBalances } = load('lib/warehouse/parcels.ts');
  const shipment = {
    ...parcel,
    items: [
      { productId: 'p1', quantity: '0.3' },
      { productId: 'p2', quantity: '20' },
    ],
  };
  const arrivals = {
    ...doc,
    receipts: [
      {
        id: 'one',
        sourceId: 'a',
        published: false,
        lines: [{ productId: 'p1', received: '0.1', accepted: '0' }],
      },
      {
        id: 'two',
        sourceId: 'a',
        published: false,
        lines: [
          { productId: 'p1', received: '0.2', accepted: '0.2' },
          { productId: 'p2', received: '7', accepted: '7' },
        ],
      },
      {
        id: 'other',
        sourceId: 'different-parcel',
        lines: [{ productId: 'p2', received: '100', accepted: '100' }],
      },
    ],
  };
  const balances = parcelArrivalBalances(arrivals, shipment);
  assert.equal(balances[0].remaining, '0');
  assert.equal(balances[0].complete, true);
  assert.equal(balances[1].remaining, '13');
  assert.equal(balances[1].complete, false);
  assert.deepEqual(
    balances.filter((p) => !p.complete).map((p) => p.productId),
    ['p2'],
  );
  assert.equal(
    parcelArrivalBalances(arrivals, shipment, 'two')[0].remaining,
    '0.2',
  );
});
test('supplier overdelivery requires explicit confirmation and a reason; the excess is calculated by the server', () => {
  const { parcelArrivalLine, parcelArrivalExcess } = load(
    'lib/warehouse/parcels.ts',
  );
  const state = {
    ...doc,
    receipts: [
      {
        id: 'old',
        sourceId: parcel.id,
        lines: [{ productId: 'p1', received: '50', accepted: '50' }],
      },
    ],
  };
  assert.equal(parcelArrivalExcess(state, parcel, 'p1', '15'), '5');
  assert.throws(
    () => parcelArrivalLine(state, parcel, 'p1', '15'),
    /Confirm the extra quantity/,
  );
  assert.throws(
    () =>
      parcelArrivalLine(state, parcel, 'p1', '15', undefined, {
        confirmed: 'true',
        reason: 'More units',
      }),
    /Confirm/,
  );
  assert.throws(
    () =>
      parcelArrivalLine(state, parcel, 'p1', '15', undefined, {
        confirmed: true,
        reason: '',
      }),
    /why the supplier/,
  );
  assert.deepEqual(
    parcelArrivalLine(state, parcel, 'p1', '15', undefined, {
      confirmed: true,
      reason: 'Supplier included five bonus units.',
    }),
    { quantity: '5', reason: 'Supplier included five bonus units.' },
  );
  assert.equal(parcelArrivalLine(state, parcel, 'p1', '10'), undefined);
});

test('confirmed bonus units do not create false replacement entitlement', () => {
  const state = {
    ...doc,
    receipts: [
      {
        id: 'extra',
        sourceId: parcel.id,
        lines: [
          {
            productId: 'p1',
            received: '65',
            accepted: '60',
            overage: {
              quantity: '5',
              reason: 'Supplier bonus',
              by: 'warehouse',
              at: '2027-01-01',
            },
          },
        ],
      },
    ],
  };
  const more = {
    id: 'replacement',
    supplier: 'A',
    courier: 'SF',
    tracking: 'OTHER-TRACKING',
    items: [{ productId: 'p1', quantity: '45' }],
  };
  assert.throws(
    () => validateParcel(more, products, [parcel], state),
    /exceed/,
  );
  validateParcel(
    { ...more, items: [{ productId: 'p1', quantity: '40' }] },
    products,
    [parcel],
    state,
  );
});

test('request totals distinguish a completed recorded parcel from an incompletely dispatched request', () => {
  const { expectedReceiptProgress } = load('lib/warehouse/parcels.ts');
  const request = {
    ...doc,
    expectedProducts: [
      { id: 'p1', name: 'Cables', quantity: '100' },
      { id: 'p2', name: 'Stands', quantity: '50' },
    ],
    supplierParcels: [
      {
        ...parcel,
        items: [
          { productId: 'p1', quantity: '60' },
          { productId: 'p2', quantity: '20' },
        ],
      },
    ],
    receipts: [
      {
        id: 'first',
        sourceId: 'a',
        lines: [{ productId: 'p1', received: '30', accepted: '30' }],
      },
      {
        id: 'second',
        sourceId: 'a',
        lines: [
          { productId: 'p1', received: '30', accepted: '30' },
          { productId: 'p2', received: '20', accepted: '20' },
        ],
      },
    ],
  };
  const progress = expectedReceiptProgress(request);
  assert.deepEqual(
    progress.map((p) => p.remaining),
    ['40', '30'],
  );
  assert.deepEqual(
    progress.map((p) => p.notDispatched),
    ['40', '30'],
  );
  assert.throws(
    () => assertExpectedGoodsReceived(request),
    /40 Cables: 60 of 100 received/,
  );
  const corrected = {
    ...request,
    expectedProducts: request.expectedProducts.map((p) => ({
      ...p,
      quantity: p.id === 'p1' ? '60' : '20',
    })),
  };
  assert.deepEqual(
    expectedReceiptProgress(corrected).map((p) => p.remaining),
    ['0', '0'],
  );
  assert.doesNotThrow(() => assertExpectedGoodsReceived(corrected));
});
