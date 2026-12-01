import test from 'node:test';
import assert from 'node:assert/strict';
import { phoneSpecs } from '../lib/shop/phone-specs.mjs';
import { phonePriceListRows } from '../lib/shop/phone-price-list.mjs';
import { isPhoneBrand } from '../lib/shop/phone-brands.mjs';
const product = (name) => ({
  productName: name,
  productCategory: 'phone',
  productVisibility: true,
  productStatus: 'available',
  productPrice: 500000,
});
test('brand export isolates eligible inventory', () => {
  const ps = [
    product('Google Pixel 9 Pro 256GB'),
    product('iPhone 16 128GB'),
    product('Samsung Galaxy S23 Ultra 256GB'),
    { ...product('Google Pixel 8'), productVisibility: false },
    { ...product('Google Pixel 7'), productStatus: 'sold' },
  ];
  assert.equal(phonePriceListRows(ps, 'pixel').length, 1);
  assert.equal(phonePriceListRows(ps, 'samsung')[0].specs.ram, '12GB');
  assert.equal(phonePriceListRows(ps, 'iphone')[0].specs.screen, '6.1 in');
  assert.equal(isPhoneBrand('toString'), false);
  assert.throws(() => phonePriceListRows(ps, 'invalid'));
});
test('model matching separates storage, RAM and similar model names', () => {
  assert.equal(phoneSpecs('Google Pixel 9 Pro 256GB - 12GB RAM').ram, '16GB');
  assert.equal(phoneSpecs('Google Pixel 8 128GB').ram, '8GB');
  assert.equal(phoneSpecs('Google Pixel 9 Pro XL 512GB').screen, '6.8 in');
  assert.equal(
    phoneSpecs('Samsung Galaxy Z Fold 7 512GB').screen,
    '8.0 in main / 6.5 in cover',
  );
  assert.equal(phoneSpecs('iPhone 120'), null);
});

test('every brand and combined export requires explicit visibility', () => {
  for (const [brand, name] of [
    ['iphone', 'iPhone 16 128GB'],
    ['samsung', 'Samsung Galaxy S23 Ultra 256GB'],
    ['pixel', 'Google Pixel 9 128GB'],
  ]) {
    const visible = { ...product(name), pidProduct: 'visible' };
    const hidden = [false, null, undefined].map((visibility, index) => ({
      ...product(name), pidProduct: `hidden-${index}`, productVisibility: visibility,
    }));
    for (const selection of [brand, null]) {
      assert.deepEqual(phonePriceListRows([visible, ...hidden], selection).map(row => row.id), ['visible']);
      assert.deepEqual(phonePriceListRows(hidden, selection), []);
    }
    assert.deepEqual(phonePriceListRows([{ ...visible, productVisibility: false }], brand), []);
  }
});
