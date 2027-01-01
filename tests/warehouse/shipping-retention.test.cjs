const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { unusedShippingRequestEligible: eligible } =
  require('./retention-loader.cjs')('lib/shipping/retention.ts');
const now = new Date('2027-01-01T12:00:00Z');
const row = {
  pidShippingOnly: 'LOCAL-UNIT',
  pidUser: 'LOCAL-USER',
  status: 'request-received',
  createdAt: new Date('2026-12-18T12:00:00Z'),
  trackingNumber: '',
  ext2: null,
};
const empty = { version: 1, receipts: [], dispatches: [], requests: [] };
test('expires only at or beyond fourteen full days, including legacy empty requests', () => {
  assert.equal(eligible(row, null, false, now), true);
  assert.equal(
    eligible(
      row,
      JSON.stringify({
        ...empty,
        expectedProducts: [{ name: 'Cables', quantity: '50' }],
      }),
      false,
      now,
    ),
    true,
  );
  assert.equal(
    eligible(
      { ...row, createdAt: new Date(row.createdAt.getTime() + 1) },
      null,
      false,
      now,
    ),
    false,
  );
});
test('supplier dispatches, warehouse receipts, plans, issues and checks all protect a request', () => {
  for (const key of ['supplierParcels', 'receipts', 'dispatches', 'requests'])
    assert.equal(
      eligible(
        row,
        JSON.stringify({ ...empty, [key]: [{ id: 'record' }] }),
        false,
        now,
      ),
      false,
      key,
    );
  assert.equal(
    eligible(
      row,
      JSON.stringify({ ...empty, completedReceiptCheck: { by: 'manager' } }),
      false,
      now,
    ),
    false,
  );
  assert.equal(
    eligible({ ...row, trackingNumber: ' SF123 ' }, null, false, now),
    false,
  );
});
test('financial activity, partner shipments and progressed or cancelled requests are preserved', () => {
  assert.equal(eligible(row, null, true, now), false);
  assert.equal(
    eligible({ ...row, ext2: 'PARTNER_API' }, null, false, now),
    false,
  );
  for (const status of [
    'product-shipped',
    'ready-to-ship',
    'product-arrived',
    'invoiced',
    'paid',
    'request-cancelled',
    'completed',
  ])
    assert.equal(eligible({ ...row, status }, null, false, now), false, status);
});
test('malformed records and missing owners or dates fail closed', () => {
  for (const document of [
    'not json',
    'null',
    '{}',
    JSON.stringify({ ...empty, version: 2 }),
    JSON.stringify({ ...empty, receipts: {} }),
  ])
    assert.equal(eligible(row, document, false, now), false);
  assert.equal(eligible({ ...row, pidUser: null }, null, false, now), false);
  assert.equal(eligible({ ...row, createdAt: null }, null, false, now), false);
});
