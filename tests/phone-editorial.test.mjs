import test from 'node:test';
import assert from 'node:assert/strict';
import { phoneEditorialCopy } from '../lib/shop/phone-editorial.ts';
import { phoneBuyingGuides } from '../lib/shop/phone-buying-guides.ts';

const models = [
  'iPhone 12',
  'iPhone 12 Pro',
  'iPhone 12 Pro Max',
  'iPhone 13',
  'iPhone 13 Pro',
  'iPhone 13 Pro Max',
  'iPhone 14',
  'iPhone 14 Plus',
  'iPhone 14 Pro',
  'iPhone 14 Pro Max',
  'iPhone 15',
  'iPhone 15 Plus',
  'iPhone 15 Pro',
  'iPhone 15 Pro Max',
  'iPhone 16',
  'iPhone 16 Pro',
  'iPhone 16 Pro Max',
  'iPhone 17',
  'iPhone 17 Pro',
  'iPhone 17 Pro Max',
  'iPhone 18 Pro',
  'iPhone 18 Pro Max',
  'Google Pixel 7',
  'Google Pixel 7 Pro',
  'Google Pixel 8',
  'Google Pixel 8 Pro',
  'Google Pixel 9',
  'Google Pixel 9 Pro',
  'Google Pixel 9 Pro XL',
  'Google Pixel 10',
  'Google Pixel 10 Pro',
  'Google Pixel 10 Pro XL',
  'Samsung Galaxy S21 Ultra',
  'Samsung Galaxy S22 Ultra',
  'Samsung Galaxy S22+',
  'Samsung Galaxy S23 Ultra',
  'Samsung Galaxy S24 Ultra',
  'Samsung Galaxy S25 Ultra',
  'Samsung Galaxy Z Fold 3',
  'Samsung Galaxy Z Fold 4',
  'Samsung Galaxy Z Fold 5',
  'Samsung Galaxy Z Fold 6',
  'Samsung Galaxy Z Fold 7',
];

const product = (productName, productCondition = 'PRE_OWNED') => ({
  productName,
  productCategory: 'phone',
  productCondition,
  productStatus: 'available',
});

test('every active phone model family has substantive model-specific copy', () => {
  for (const model of models) {
    const copy = phoneEditorialCopy(product(`${model} 256GB — Refurbished`));
    assert.ok(copy, model);
    assert.equal(copy.model, model);
    assert.ok(copy.description.length > 500, model);
    if (Object.values(phoneBuyingGuides).some((g) => g.model === model)) {
      assert.match(
        copy.description,
        /fully unlocked and works with Nigerian mobile networks/,
      );
    } else {
      assert.match(
        copy.description,
        /sourc(?:es|ed) (?:this phone )?from China (?:on order|after ordering)/i,
      );
    }
    assert.match(
      copy.features,
      /Complimentary screen protector and phone case/,
    );
    assert.doesNotMatch(copy.description, /<\/?[a-z][^>]*>/i);
  }
});

test('iPhone 14 Pro Max storage variants explain distinct buying decisions', () => {
  const copies = [128, 256, 512].map((storage) =>
    phoneEditorialCopy(product(`iPhone 14 Pro Max ${storage}GB — Refurbished`)),
  );
  assert.equal(new Set(copies.map((copy) => copy.description)).size, 3);
  assert.match(copies[0].description, /1080p at 30 frames per second/);
  assert.match(copies[1].description, /ProRes up to 4K/);
  assert.match(copies[2].description, /4K footage/);
});

test('Pixel 9 Pro storage variants have distinct, useful buyer guidance', () => {
  const small = phoneEditorialCopy(
    product('Google Pixel 9 Pro 128GB — Refurbished'),
  );
  const large = phoneEditorialCopy(
    product('Google Pixel 9 Pro 256GB — Refurbished'),
  );
  assert.notEqual(small.description, large.description);
  assert.match(small.description, /128GB Pixel 9 Pro/);
  assert.match(large.description, /256GB Pixel 9 Pro/);
});

test('Galaxy S22 Ultra guide addresses its distinct refurbished unit checks', () => {
  const copy = phoneEditorialCopy(
    product('Samsung Galaxy S22 Ultra 256GB - 2 SIMs - Refurbished'),
  );
  assert.match(copy.description, /built-in S Pen/);
  assert.match(copy.description, /3x and 10x telephoto (?:cameras|lenses)/);
  assert.match(
    copy.description,
    /fully unlocked and works with Nigerian mobile networks/,
  );
  assert.match(copy.specifications, /SIM: 2 SIMs/);
});

test('the exact storage, colour, SIM and condition appear only when supported', () => {
  const copy = phoneEditorialCopy(
    product('iPhone 18 Pro Max 512GB — Burgundy — Brand new', 'BRAND_NEW'),
  );
  assert.match(copy.description, /512GB storage in Burgundy/);
  assert.match(copy.specifications, /Condition: Brand new/);
  assert.match(copy.specifications, /Listed colour: Burgundy/);
  assert.doesNotMatch(copy.specifications, /Refurbished/);

  const samsung = phoneEditorialCopy(
    product('Samsung Galaxy S25 Ultra 256GB - 2 SIMs - Refurbished'),
  );
  assert.match(samsung.specifications, /SIM: 2 SIMs/);
});

test('other categories and unavailable archive pages keep their own copy', () => {
  assert.equal(
    phoneEditorialCopy({
      ...product('iPhone 13 128GB — Refurbished'),
      productCategory: 'laptop',
    }),
    null,
  );
  assert.equal(
    phoneEditorialCopy({
      ...product('iPhone 13 128GB — Refurbished'),
      productStatus: 'unavailable',
    }),
    null,
  );
});
