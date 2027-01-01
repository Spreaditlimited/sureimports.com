const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
const p = {};
new Function(
  'exports',
  ts.transpileModule(fs.readFileSync('lib/warehouse/policy.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
)(p);
function fixture() {
  const d = p.emptyWarehouseDocument();
  d.receipts = [
    {
      id: 'r1',
      revision: 2,
      published: true,
      review: { state: 'CONFIRMED', revision: 2 },
      lines: [{ id: 'l1', accepted: '10' }],
    },
  ];
  d.completedReceiptCheck = { receiptVersions: { r1: 2 } };
  const dispatch = {
    id: 'd1',
    method: 'AIR',
    allocations: [{ receiptId: 'r1', lineId: 'l1', quantity: '5' }],
    state: 'ACCEPTED',
    measurement: '2',
    unit: 'KG',
    tracking: 'TRACK',
    quote: { totalRmb: '10.00', acceptedAt: '2027-01-01' },
  };
  d.dispatches = [dispatch];
  return { d, dispatch };
}
test('RMB quotes convert with system NGN/RMB and RMB/USD without intermediate currency rounding', () => {
  assert.deepEqual(
    p.quoteAmounts(
      [
        { label: 'Inspection', quantity: '2', unitRmb: '10' },
        { label: 'Forwarding', quantity: '1', unitRmb: '15' },
      ],
      { ngnPerRmb: '230', rmbPerUsd: '7' },
    ),
    { totalRmb: '35.00', totalNgn: '8050.00', totalUsd: '5.00' },
  );
  assert.deepEqual(
    p.quoteAmounts([{ label: 'Fraction', quantity: '3', unitRmb: '0.035' }], {
      ngnPerRmb: '230',
      rmbPerUsd: '7',
    }),
    { totalRmb: '0.11', totalNgn: '24.15', totalUsd: '0.02' },
  );
  assert.throws(() =>
    p.quoteAmounts([{ label: 'Fee', quantity: '1', unitRmb: '3' }], {
      ngnPerRmb: '0',
      rmbPerUsd: '7',
    }),
  );
});
test('unset external shipper fees do not silently become free', () => {
  assert.throws(
    () =>
      p.feeLines({
        revision: 1,
        consolidationRmb: null,
        checkingRmb: '0',
      }),
    /not configured/,
  );
  assert.equal(
    p.feeLines(
      {
        revision: 2,
        consolidationRmb: '0',
        checkingRmb: '0',
      },
      '10',
    )[0].unitRmb,
    '0',
  );
});
test('split air/sea quantities cannot allocate or dispatch accepted goods twice', () => {
  const { d, dispatch } = fixture();
  d.dispatches.push({
    ...dispatch,
    id: 'sea',
    method: 'SEA',
    unit: 'CBM',
    measurement: '0.1',
  });
  p.checkAllocations(d, dispatch, true);
  dispatch.allocations[0].quantity = '6';
  assert.throws(() => p.checkAllocations(d, dispatch, true), /exceeds/);
});
test('a customer flag, stale approval or unpublished receipt blocks dispatch', () => {
  for (const change of [
    (r) => (r.review.state = 'FLAGGED'),
    (r) => r.revision++,
    (r) => (r.published = false),
  ]) {
    const { d, dispatch } = fixture();
    change(d.receipts[0]);
    assert.throws(
      () => p.assertDispatchReady(d, dispatch, true),
      /confirmation|receipt reviews/,
    );
  }
});
test('new receipt evidence invalidates the earlier customer approval', () => {
  const { d } = fixture();
  p.resetReceiptReview(d.receipts[0]);
  assert.equal(d.receipts[0].revision, 3);
  assert.equal(p.receiptApproved(d.receipts[0]), false);
});
test('reviewer override is accepted only for its exact receipt version', () => {
  const { d, dispatch } = fixture();
  d.receipts[0].review.state = 'OVERRIDDEN';
  p.assertDispatchReady(d, dispatch, true);
  d.receipts[0].revision++;
  assert.throws(() => p.assertDispatchReady(d, dispatch, true));
});
test('dispatch requires settled invoice, resolved shipping requests and tracking', () => {
  const { d, dispatch } = fixture();
  assert.throws(() => p.assertDispatchReady(d, dispatch, false), /invoice/);
  d.requests.push({ id: 'request' });
  assert.throws(
    () => p.assertDispatchReady(d, dispatch, true),
    /change request/,
  );
  d.requests[0].resolvedAt = 'now';
  dispatch.tracking = '';
  assert.throws(() => p.assertDispatchReady(d, dispatch, true), /tracking/);
});
test('dispatched receipt history cannot be rewritten', () => {
  const { d, dispatch } = fixture();
  dispatch.state = 'DISPATCHED';
  assert.throws(() => p.assertReceiptEditable(d, 'r1'), /locked/);
  p.assertReceiptEditable(d, 'other');
});
test('bad decimal inputs never become zero, negative quantities or exponent prices', () => {
  for (const value of ['-1', '1e3', 'NaN', '1 KG', '0.0000001', Infinity, null])
    assert.throws(() => p.decimalUnits(value));
});
test('procurement balances never block air or sea dispatch, irrespective of destination', () => {
  for (const country of ['Nigeria', 'Ghana', 'United Kingdom', undefined])
    for (const method of ['AIR', 'SEA']) {
      assert.equal(
        p.paymentRequiredBeforeChinaDispatch('PROCUREMENT', country, method),
        false,
      );
      const { d, dispatch } = fixture();
      dispatch.method = method;
      p.assertDispatchReady(
        d,
        dispatch,
        false,
        p.paymentRequiredBeforeChinaDispatch('PROCUREMENT', country, method),
      );
    }
});
test('Nigeria shipping-only can move before payment; other destinations retain advance payment', () => {
  assert.equal(
    p.paymentRequiredBeforeChinaDispatch('SHIPPING_ONLY', ' Nigeria ', 'SEA'),
    false,
  );
  for (const country of ['Ghana', 'United Kingdom', undefined])
    assert.equal(
      p.paymentRequiredBeforeChinaDispatch('SHIPPING_ONLY', country, 'AIR'),
      true,
    );
});
test('handover to another shipper requires settlement for both services', () => {
  for (const kind of ['PROCUREMENT', 'SHIPPING_ONLY']) {
    assert.equal(
      p.paymentRequiredBeforeChinaDispatch(kind, 'Nigeria', 'EXTERNAL'),
      true,
    );
    const { d, dispatch } = fixture();
    Object.assign(dispatch, {
      method: 'EXTERNAL',
      shipper: 'Nominated shipper',
      destination: 'China address',
    });
    assert.throws(
      () =>
        p.assertDispatchReady(
          d,
          dispatch,
          false,
          p.paymentRequiredBeforeChinaDispatch(kind, 'Nigeria', 'EXTERNAL'),
        ),
      /settled/,
    );
  }
});

test('dispatch form quantities exclude every reserved plan and release only cancelled allocations', () => {
  const { d, dispatch } = fixture();
  assert.equal(
    p.availableWarehouseQuantity(d.dispatches, 'r1', 'l1', '10'),
    '5',
  );
  dispatch.state = 'CANCELLED';
  assert.equal(
    p.availableWarehouseQuantity(d.dispatches, 'r1', 'l1', '10'),
    '10',
  );
  dispatch.state = 'CHANGE_PENDING';
  assert.equal(
    p.availableWarehouseQuantity(d.dispatches, 'r1', 'l1', '10'),
    '5',
  );
  assert.equal(p.availableWarehouseQuantity([], 'r1', 'l1', '0.125'), '0.125');
});

test('forwarding is an order-specific actual; retired global defaults cannot fill it', () => {
  const settings = {
    revision: 1,
    consolidationRmb: '5',
    checkingRmb: '3',
    forwardingRmb: '999',
  };
  assert.throws(() => p.feeLines(settings), /warehouse manager/);
  assert.throws(() => p.feeLines(settings, null), /warehouse manager/);
  assert.equal(p.feeLines(settings, '12')[2].unitRmb, '12');
  assert.equal(p.feeLines(settings, '25')[2].unitRmb, '25');
  assert.equal(p.feeLines(settings, '0')[2].unitRmb, '0');
  assert.equal(settings.forwardingRmb, '999');
});
