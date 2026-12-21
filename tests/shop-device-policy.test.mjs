import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validImei, validateDevices } from '../lib/shop/device-policy.ts';
const a = '490154203237518',
  b = '356938035643809';
test('IMEI format and checksum reject malformed identifiers', () => {
  assert.equal(validImei(a), true);
  assert.equal(validImei(b), true);
  for (const value of [
    '490154203237519',
    '123',
    '000000000000000',
    '49015420323751x',
  ])
    assert.equal(validImei(value), false);
});
test('requires an explicit IMEI count and every physical phone', () => {
  assert.throws(() =>
    validateDevices([{ unit: 1, imeiCount: 0, imei1: a }], 1),
  );
  assert.throws(() =>
    validateDevices([{ unit: 1, imeiCount: 1, imei1: a }], 2),
  );
  assert.throws(() =>
    validateDevices([{ unit: 1, imeiCount: 2, imei1: a, imei2: '' }], 1),
  );
  assert.equal(
    validateDevices([{ unit: 1, imeiCount: 2, imei1: a, imei2: b }], 1).length,
    1,
  );
});
test('rejects repeated devices and duplicate IMEIs across slots', () => {
  assert.throws(() =>
    validateDevices([{ unit: 1, imeiCount: 2, imei1: a, imei2: a }], 1),
  );
  assert.throws(() =>
    validateDevices(
      [
        { unit: 1, imeiCount: 1, imei1: a },
        { unit: 2, imeiCount: 1, imei1: a },
      ],
      2,
    ),
  );
  assert.throws(() =>
    validateDevices(
      [
        { unit: 1, imeiCount: 1, imei1: a },
        { unit: 1, imeiCount: 1, imei1: b },
      ],
      2,
    ),
  );
});
