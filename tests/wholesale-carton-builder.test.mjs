import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTON_SIZE, summarizeCarton } from '../lib/shop/wholesale/carton.ts';

const offers = [
  { offerId: 'LT-25', model: 'Redmi Note 17', ramStorage: '6+128GB', colors: ['Black', 'Blue'], perPhoneNgn: 324000, availability: 'ENQUIRY' },
  { offerId: 'LT-28', model: 'Redmi Note 17 Pro Max', ramStorage: '8+256GB', colors: ['Black'], perPhoneNgn: 592500, availability: 'ENQUIRY' },
  { offerId: 'LT-05', model: 'Redmi A7 Pro', ramStorage: '4+64GB', colors: ['Black'], perPhoneNgn: null, availability: 'ENQUIRY' },
  { offerId: 'LT-40', model: 'Redmi Note 17 Pro Max', ramStorage: '8+512GB', colors: ['Black'], perPhoneNgn: 675000, availability: 'UNAVAILABLE' },
];

test('mixing models and colours produces a total only at exactly 20 phones', () => {
  const selection = [
    { offerId: 'LT-25', color: 'Black', quantity: 8 },
    { offerId: 'LT-25', color: 'Blue', quantity: 4 },
    { offerId: 'LT-28', color: 'Black', quantity: 8 },
  ];
  assert.equal(CARTON_SIZE, 20);
  assert.deepEqual(summarizeCarton(selection, offers), {
    quantity: 20, knownSubtotalNgn: 8628000, totalNgn: 8628000,
    needsQuote: false, valid: true,
  });
  assert.equal(summarizeCarton(selection.slice(0, 2), offers).totalNgn, null);
});

test('unpriced or unavailable offers need review even when an indicative price exists', () => {
  for (const offerId of ['LT-05', 'LT-40']) {
    const result = summarizeCarton([
      { offerId: 'LT-25', color: 'Black', quantity: 19 },
      { offerId, color: 'Black', quantity: 1 },
    ], offers);
    assert.equal(result.quantity, 20);
    assert.equal(result.totalNgn, null);
    assert.equal(result.needsQuote, true);
    assert.equal(result.knownSubtotalNgn, offerId === 'LT-40' ? 6831000 : 6156000);
  }
});

test('rejects overfilled cartons, unknown offers and unsupported colours', () => {
  assert.equal(summarizeCarton([
    { offerId: 'LT-25', color: 'Black', quantity: 20 },
    { offerId: 'LT-28', color: 'Black', quantity: 1 },
  ], offers).valid, false);
  assert.equal(summarizeCarton([{ offerId: 'missing', color: '', quantity: 20 }], offers).valid, false);
  assert.equal(summarizeCarton([{ offerId: 'LT-25', color: 'Gold', quantity: 20 }], offers).valid, false);
});
