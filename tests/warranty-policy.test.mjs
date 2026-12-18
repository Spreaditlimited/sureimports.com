import { sameRequestOrigin } from '../lib/security/local-origin.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { soldWarranty, deviceKind } from '../lib/warranty/snapshot.mjs';
const exports = {};
vm.runInNewContext(
  ts.transpileModule(fs.readFileSync('lib/warranty/policy.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  {
    exports,
    require: (name) => {
      if (name === './snapshot.mjs') return { soldWarranty, deviceKind };
      return createRequire(import.meta.url)(name);
    },
    Date,
    Buffer,
    URL,
  },
);
// The source policy re-exports the snapshot module; resolve it explicitly for the VM.

test('retail snapshot scope and sold terms are explicit', () => {
  assert.equal(soldWarranty('Phone', 'Refurbished', 'MONTHS3').months, 12);
  assert.equal(soldWarranty('Phone', 'Refurbished', 'MONTHS24').months, 24);
  assert.equal(soldWarranty('Laptop', 'Pre-owned', null).months, 3);
  assert.equal(soldWarranty('Laptop', 'Brand New', null).months, 12);
  assert.equal(soldWarranty('Laptop', 'unknown', null).months, null);
  for (const category of ['Watch', 'Car', 'Wholesale phones'])
    assert.equal(soldWarranty(category, 'New', 'MONTHS12'), null);
});
test('expiry clamps calendar months and claims are assessed at submission', () => {
  assert.equal(
    exports.warrantyExpiry(new Date('2026-01-31T00:00:00Z'), 3).toISOString(),
    '2026-04-30T00:00:00.000Z',
  );
  const sold = {
    verifiedAt: new Date(),
    deliveredAt: new Date('2025-12-18T00:00:00Z'),
    months: 12,
  };
  assert.doesNotThrow(() =>
    exports.assertCoverage(sold, new Date('2026-12-17T23:59:59Z')),
  );
  assert.throws(() =>
    exports.assertCoverage(sold, new Date('2026-12-18T00:00:00Z')),
  );
  assert.throws(() =>
    exports.assertCoverage({ ...sold, deliveredAt: null }, new Date()),
  );
});
test('quotes use integer minor units and explicit payer', () => {
  assert.equal(
    exports.parseLines([
      { label: 'Pickup', amountMinor: 350000, payer: 'CUSTOMER' },
    ])[0].amountMinor,
    350000,
  );
  for (const amountMinor of [-1, 1.5, NaN, Infinity])
    assert.throws(() =>
      exports.parseLines([{ label: 'Pickup', amountMinor, payer: 'CUSTOMER' }]),
    );
  assert.throws(() =>
    exports.parseLines([
      { label: 'Pickup', amountMinor: 1, payer: 'UNSPECIFIED' },
    ]),
  );
});
test('draft intake remains possible without invented fault dates', () => {
  const value = {
    kind: 'phone',
    productName: 'Test phone',
    purchaseReference: 'Synthetic invoice',
  };
  assert.equal(exports.parseFault(value, true).faultDate, '');
  assert.throws(() => exports.parseFault(value));
  assert.throws(() => exports.parseFault({ ...value, kind: 'watch' }, true));
});
test('stage graph allows operational branches without skipping review', () => {
  assert.ok(!exports.transitions.SUBMITTED.includes('REPAIR'));
  assert.ok(exports.transitions.RESOLVED.includes('REVIEW'));
  assert.ok(exports.transitions.INSPECTION.includes('REPAIR'));
  assert.ok(exports.terminal('RESOLVED'));
  assert.ok(!exports.terminal('QUALITY_CHECK'));
});

test('production origin checks stay strict while local loopback aliases work', () => {
  const request = (origin, site = 'same-origin') =>
    new Request('http://localhost:3015/api/warranty/claims', {
      method: 'POST',
      headers: { origin, 'sec-fetch-site': site },
    });
  assert.equal(
    exports.trustedWarrantyMutation(request('http://127.0.0.1:3015'), true),
    true,
  );
  assert.equal(
    exports.trustedWarrantyMutation(request('http://127.0.0.1:3015'), false),
    false,
  );
  assert.equal(
    exports.trustedWarrantyMutation(request('https://untrusted.example'), true),
    false,
  );
  assert.equal(
    exports.trustedWarrantyMutation(
      request('http://localhost:3015', 'cross-site'),
      true,
    ),
    false,
  );
});

test('sign-in loopback exception is development-only and rejects deceptive origins', () => {
  assert.equal(
    sameRequestOrigin(
      'http://localhost:3015/api/auth/login',
      'http://127.0.0.1:3015',
      true,
    ),
    true,
  );
  assert.equal(
    sameRequestOrigin(
      'http://localhost:3015/api/auth/login',
      'http://127.0.0.1:3015',
      false,
    ),
    false,
  );
  for (const origin of [
    'http://localhost:3024',
    'https://untrusted.example',
    'http://localhost.evil:3015',
    'http://127.0.0.1:3015/path',
    'null',
  ])
    assert.equal(
      sameRequestOrigin('http://localhost:3015/api/auth/login', origin, true),
      false,
    );
});
