import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rankShopAlternatives,
  shopStatusAllowsOrder,
  unavailableShopProduct,
} from '../lib/shop/product-availability.ts';
import {
  productDescription,
  shopProductSchema,
} from '../lib/shop/discovery.ts';

const product = {
  pidProduct: 'OLD',
  productName: 'iPhone 11 Pro 256GB',
  productBrand: 'Apple',
  productCategory: 'phone',
  productImage: 'https://example.com/old-product.jpg',
  productCondition: 'PRE_OWNED',
  productStatus: 'unavailable',
  productPrice: 999999,
  productMOQ: 4,
  productDescription: 'Old sales pitch and price promise',
  productFeature: 'Old package promise',
  productSpecification: 'Old delivery guarantee',
  warrantyPeriod: 'MONTHS12',
};
const offer = (id, name, overrides = {}) => ({
  ...product,
  pidProduct: id,
  productName: name,
  productVisibility: true,
  productStatus: 'available',
  productPrice: 400000,
  ...overrides,
});

test('all categories get an unavailable identity without stale commercial fields', () => {
  for (const category of [
    'phone',
    'laptop',
    'watch',
    'tablet',
    'accessories',
    null,
  ]) {
    const original = { ...product, productCategory: category };
    const safe = unavailableShopProduct(original);
    assert.equal(safe.pidProduct, original.pidProduct);
    assert.equal(safe.productName, original.productName);
    assert.equal(safe.productCategory, category);
    assert.equal(safe.productImage, original.productImage);
    assert.equal(safe.productStatus, 'unavailable');
    for (const key of [
      'productPrice',
      'productMOQ',
      'productDescription',
      'productFeature',
      'productSpecification',
      'warrantyPeriod',
    ]) {
      assert.equal(safe[key], null, category + ' ' + key);
    }
    assert.equal(original.productPrice, 999999);
  }
});

test('paused and unpublished draft identities, images and copy stay private', () => {
  for (const status of ['paused', 'draft', ' DRAFT ']) {
    const safe = unavailableShopProduct({ ...product, productStatus: status });
    assert.equal(safe.productName, 'Product unavailable');
    assert.equal(safe.productBrand, null);
    assert.equal(safe.productImage, null);
    assert.equal(safe.productCondition, null);
    assert.equal(safe.productDescription, null);
    assert.doesNotMatch(JSON.stringify(safe), /iPhone|example\.com|Old sales/);
  }
});

test('only legacy blank or explicitly available statuses permit ordering', () => {
  for (const status of [null, undefined, '', 'available', ' AVAILABLE ']) {
    assert.equal(shopStatusAllowsOrder(status), true);
  }
  for (const status of ['unavailable', 'paused', 'draft', 'sold', 'unknown']) {
    assert.equal(shopStatusAllowsOrder(status), false);
  }
});

test('alternatives prefer the exact phone family over a cheaper Pro Max or other brand', () => {
  const candidates = [
    offer('other', 'Google Pixel 8 128GB', {
      productBrand: 'Google',
      productPrice: 100000,
    }),
    offer('max', 'iPhone 11 Pro Max 256GB', { productPrice: 200000 }),
    offer('same', 'iPhone 11 Pro 64GB', { productPrice: 450000 }),
  ];
  assert.deepEqual(
    rankShopAlternatives(product, candidates).map((p) => p.pidProduct),
    ['same', 'max', 'other'],
  );
  assert.equal(
    candidates[0].pidProduct,
    'other',
    'ranking does not mutate source order',
  );
});

test('watch alternatives recognise Series 10 across title ordering without confusing SE', () => {
  const old = {
    ...product,
    productName: 'Brand New Apple Watch 42mm Series 10 GPS',
    productCategory: 'watch',
  };
  const candidates = [
    offer('se', 'Apple Watch Series 10 SE 40mm', {
      productCategory: 'watch',
      productPrice: 100000,
    }),
    offer('s10', 'Apple Watch Series 10 46mm — Pre-owned', {
      productCategory: 'watch',
    }),
  ];
  assert.equal(rankShopAlternatives(old, candidates)[0].pidProduct, 's10');
});

test('hidden, paused, invalid-price, unnamed and self offers cannot be alternatives', () => {
  const bad = [
    offer('hidden', 'Phone', { productVisibility: false }),
    offer('paused', 'Phone', { productStatus: 'paused' }),
    offer('zero', 'Phone', { productPrice: 0 }),
    offer('nan', 'Phone', { productPrice: NaN }),
    offer('infinite', 'Phone', { productPrice: Infinity }),
    offer('blank', ''),
    offer('OLD', product.productName),
  ];
  assert.deepEqual(rankShopAlternatives(product, bad), []);
  assert.equal(
    rankShopAlternatives(product, [
      offer('legacy', 'Phone', { productStatus: null }),
    ]).length,
    1,
  );
});

test('fallbacks rank the same category first and respect the card limit', () => {
  const candidates = Array.from({ length: 7 }, (_, i) =>
    offer('P' + i, 'Phone ' + i),
  );
  candidates.unshift(
    offer('watch', 'Apple Watch', {
      productCategory: 'watch',
      productPrice: 1,
    }),
  );
  const result = rankShopAlternatives(product, candidates);
  assert.equal(result.length, 4);
  assert.ok(result.every((p) => p.productCategory === 'phone'));
});

test('unavailable metadata cannot advertise a purchase or emit a stale priced offer', () => {
  assert.match(productDescription(product), /not available at the moment/);
  assert.doesNotMatch(productDescription(product), /Buy |999999/);
  const schema = shopProductSchema(product, product.productImage);
  assert.equal(schema['@type'], 'WebPage');
  assert.equal(schema.offers, undefined);
});
