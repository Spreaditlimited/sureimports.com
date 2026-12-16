const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const offers = require('../lib/shop/wholesale/offers.json');

const source = fs.readFileSync('lib/shop/wholesale/pricing.ts', 'utf8');
const code = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText;
const loaded = { exports: {} };
new Function('module', 'exports', code)(loaded, loaded.exports);
const { calculateWholesalePrice, publicWholesalePrice } = loaded.exports;

test('every supplier offer has a calculated price after a reviewed snapshot is published', () => {
  assert.equal(offers.length, 37);
  for (const offer of offers) {
    const amounts = calculateWholesalePrice({ supplierUsd: offer.supplierUsd,
      rateNgnPerUsd: '1500', allowanceNgn: '20000', markupNgn: '25000' });
    const visible = publicWholesalePrice(amounts, true);
    assert.ok(visible.perPhoneNgn > 0, offer.offerId);
    assert.equal(visible.cartonNgn, visible.perPhoneNgn * 20, offer.offerId);
    assert.equal('supplierUsd' in visible, false);
    assert.equal('retail' in visible, false);
  }
});

test('an unpublished pricing snapshot exposes no price', () => {
  const amounts = calculateWholesalePrice({ supplierUsd: '186', rateNgnPerUsd: '1500',
    allowanceNgn: '20000', markupNgn: '25000' });
  assert.deepEqual(publicWholesalePrice(amounts, false), {
    perPhoneNgn: null, cartonNgn: null,
  });
  assert.deepEqual(publicWholesalePrice(amounts, true), {
    perPhoneNgn: 324000, cartonNgn: 6480000,
  });
});
