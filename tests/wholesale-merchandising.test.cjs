const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const offers = require('../lib/shop/wholesale/offers.json');
const research = require('../lib/shop/wholesale/retail-research.json');

const source = fs.readFileSync('lib/shop/wholesale/merchandising.ts', 'utf8');
const code = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
} }).outputText;
const loaded = { exports: {} };
new Function('module', 'exports', code)(loaded, loaded.exports);
const { sortWholesaleOffersByObservedValue } = loaded.exports;

function offer(id, price, availability = 'ENQUIRY') {
  const sourceOffer = offers.find(item => item.offerId === id);
  return { offerId: id, model: sourceOffer.model, ramStorage: sourceOffer.ramStorage,
    perPhoneNgn: price, variantConfirmationRequired: sourceOffer.variantConfirmationRequired,
    availability };
}

const observations = Object.entries(research.offers).flatMap(([offerId, entries]) =>
  entries.map(entry => ({ ...entry, offerId, checkedAt: research.checkedAt })));

test('recent exact product matches put the stronger wholesale offers first', () => {
  const candidates = [offer('LT-05', 222000), offer('LT-25', 324000),
    offer('LT-28', 592500), offer('LT-58', 1020000)];
  const sorted = sortWholesaleOffersByObservedValue(candidates, observations,
    new Date('2026-12-16T12:00:00Z'));
  assert.deepEqual(sorted.map(item => item.offerId), ['LT-58', 'LT-28', 'LT-25', 'LT-05']);
});

test('an expired comparison, unavailable phone or insufficient price gap is not promoted', () => {
  const candidates = [offer('LT-25', 324000), offer('LT-28', 592500, 'UNAVAILABLE'),
    offer('LT-58', 1180000)];
  const sorted = sortWholesaleOffersByObservedValue(candidates, observations,
    new Date('2026-12-16T12:00:00Z'));
  assert.equal(sorted[0].offerId, 'LT-25');
  const afterExpiry = sortWholesaleOffersByObservedValue([offer('LT-25', 324000),
    offer('LT-05', 222000)], observations, new Date('2027-02-01T12:00:00Z'));
  assert.equal(afterExpiry[0].offerId, 'LT-05');
});
