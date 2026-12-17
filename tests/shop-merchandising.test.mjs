import test from 'node:test';
import assert from 'node:assert/strict';
import {
  selectShopMerchandising,
  storefrontSelection,
} from '../lib/shop/merchandising.ts';

const card = (id, overrides = {}) => ({
  pidProduct: id,
  productName: 'Current catalogue name',
  productBrand: 'Brand',
  productCategory: 'phone',
  productPrice: 123456.7,
  productImage: 'https://example.com/current-image.jpg',
  productCondition: 'PRE_OWNED',
  productMOQ: 1,
  productStatus: null,
  ...overrides,
});

test('editorial order survives database ordering and preserves current catalogue fields', () => {
  const rows = storefrontSelection.featured.map((id, i) =>
    card(id, { productPrice: 100 + i }),
  );
  const data = selectShopMerchandising([...rows].reverse());
  assert.deepEqual(
    data.featured.map((p) => p.pidProduct),
    [...storefrontSelection.featured],
  );
  assert.deepEqual(data.featured, rows);
});

test('a missing or unavailable selection is omitted without replacing it with another product', () => {
  const [first, second] = storefrontSelection.featured;
  const data = selectShopMerchandising([
    card(first, { productStatus: 'unavailable' }),
    card(second),
    card('unselected'),
  ]);
  assert.deepEqual(
    data.featured.map((p) => p.pidProduct),
    [second],
  );
  assert.equal(data.hero, null);
});

test('incomplete prices, images and bulk-only products cannot be featured', () => {
  const id = storefrontSelection.featured[0];
  for (const overrides of [
    { productPrice: null },
    { productPrice: 0 },
    { productPrice: NaN },
    { productImage: '' },
    { productName: ' ' },
    { productMOQ: 5 },
  ]) {
    assert.deepEqual(
      selectShopMerchandising([card(id, overrides)]).featured,
      [],
    );
  }
});

test('category imagery is removed if a selected item has been recategorised', () => {
  const id = storefrontSelection.categories.watch;
  assert.equal(
    selectShopMerchandising([card(id, { productCategory: 'phone' })]).categories
      .watch,
    undefined,
  );
  assert.equal(
    selectShopMerchandising([card(id, { productCategory: 'watch' })]).categories
      .watch.pidProduct,
    id,
  );
});

test('hero and category selection reflect edits to the current product', () => {
  const current = card(storefrontSelection.hero, {
    productPrice: 789000,
    productCondition: 'REFURBISHED',
    productImage: 'https://example.com/revised.jpg',
  });
  const data = selectShopMerchandising([current]);
  assert.deepEqual(data.hero, current);
  assert.deepEqual(data.categories.phone, current);
});
