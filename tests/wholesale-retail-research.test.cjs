const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

const research = require('../lib/shop/wholesale/retail-research.json');
const offers = require('../lib/shop/wholesale/offers.json');

function loadTypeScript(path, imports = {}) {
  const source = fs.readFileSync(path, 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  } }).outputText;
  const loadedModule = { exports: {} };
  new Function('require', 'module', 'exports', code)(
    name => name in imports ? imports[name] : require(name), loadedModule, loadedModule.exports,
  );
  return loadedModule.exports;
}

const { assessRetailPrice, publicWholesalePrice } = loadTypeScript('lib/shop/wholesale/retail.ts', {
  './retail-research.json': research,
});
const { calculateWholesalePrice } = loadTypeScript('lib/shop/wholesale/pricing.ts');
const checked = new Date('2026-12-15T12:00:00Z');

test('retail evidence uses real offer IDs, at least two retailers and source links', () => {
  const known = new Set(offers.map(offer => offer.offerId));
  for (const [offerId, sources] of Object.entries(research.offers)) {
    assert.ok(known.has(offerId), `unknown offer ${offerId}`);
    assert.ok(sources.length >= 2, `${offerId} needs two sources`);
    assert.equal(new Set(sources.map(source => source.retailer)).size, sources.length);
    for (const source of sources) {
      assert.ok(source.amountNgn > 0);
      assert.match(source.url, /^https:\/\//);
    }
  }
});

test('matching retail prices use the lowest listing and derive gross margin from live wholesale cost', () => {
  const price = calculateWholesalePrice({ supplierUsd: '186', rateNgnPerUsd: '1500',
    allowanceNgn: '20000', markupNgn: '25000' });
  assert.deepEqual(price, { perPhoneNgn: 324000, cartonNgn: 6480000 });
  const result = assessRetailPrice('LT-25', price.perPhoneNgn, false, null, checked);
  assert.equal(result.status, 'recommended');
  assert.equal(result.recommendedNgn, 356000);
  assert.equal(result.grossProfitPhoneNgn, 32000);
  assert.equal(result.grossProfitCartonNgn, 640000);
});

test('does not recommend a loss, an unconfirmed variant or divergent prices', () => {
  assert.equal(assessRetailPrice('LT-05', 222000, false, null, checked).status, 'below_cost');
  assert.equal(assessRetailPrice('LT-43', 190500, true, null, checked).status, 'variant_pending');
  assert.equal(assessRetailPrice('LT-11', 235500, false, null, checked).status, 'dispersed');
  assert.equal(assessRetailPrice('LT-10', 651000, false, null, checked).status, 'below_cost');
});

test('stale research is removed and an admin update can replace one retailer listing', () => {
  assert.equal(assessRetailPrice('LT-25', 324000, false, null, new Date('2027-01-20T12:00:00Z')).status, 'no_match');
  const updated = assessRetailPrice('LT-25', 324000, false,
    { retailer: 'SLOT', amountNgn: 390000, url: 'https://slot.ng/example', checkedAt: '2026-12-15' }, checked);
  assert.equal(updated.sources.find(source => source.retailer === 'SLOT').amountNgn, 390000);
});

test('public prices require at least ₦30,000 headroom and hidden amounts are not serialized', () => {
  const visible = [];
  for (const offer of offers) {
    const amounts = calculateWholesalePrice({ supplierUsd: offer.supplierUsd,
      rateNgnPerUsd: '1500', allowanceNgn: '20000', markupNgn: '25000' });
    const assessment = assessRetailPrice(offer.offerId, amounts.perPhoneNgn,
      offer.variantConfirmationRequired, null, checked);
    const result = publicWholesalePrice(amounts, assessment, true);
    if (result.cartonNgn !== null) visible.push(offer.offerId);
    else assert.deepEqual(result, { perPhoneNgn: null, cartonNgn: null });
    assert.equal('retail' in result, false);
  }
  assert.deepEqual(visible.sort(), ['LT-25', 'LT-28', 'LT-40', 'LT-54', 'LT-58']);
});

test('a qualifying offer remains private until a reviewed price snapshot is published', () => {
  const amounts = { perPhoneNgn: 324000, cartonNgn: 6480000 };
  const assessment = assessRetailPrice('LT-25', amounts.perPhoneNgn, false, null, checked);
  assert.equal(assessment.status, 'recommended');
  assert.deepEqual(publicWholesalePrice(amounts, assessment), {
    perPhoneNgn: null, cartonNgn: null,
  });
  assert.deepEqual(publicWholesalePrice(amounts, assessment, true), amounts);
});
