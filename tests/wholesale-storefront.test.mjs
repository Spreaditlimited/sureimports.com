import test from 'node:test';
import assert from 'node:assert/strict';
import {
  featuredWholesaleIds,
  selectFeaturedWholesaleOffers,
  wholesaleMemoryLabel,
  wholesaleStorageGb,
} from '../lib/shop/wholesale/storefront.ts';

const offer = (offerId, overrides = {}) => ({
  offerId,
  model: 'Example phone',
  modelSlug: 'example-phone',
  ramStorage: '8+256GB',
  colors: ['Black'],
  supplierNote: '',
  variantConfirmationRequired: false,
  image: '/images/example.png',
  brand: 'POCO',
  perPhoneNgn: 300000,
  cartonNgn: 6000000,
  availability: 'ENQUIRY',
  leadTime: null,
  ...overrides,
});

test('featured offers retain current published values and editorial order', () => {
  const rows = featuredWholesaleIds.map((id, i) =>
    offer(id, { perPhoneNgn: 100000 + i, cartonNgn: (100000 + i) * 20 }),
  );
  assert.deepEqual(selectFeaturedWholesaleOffers([...rows].reverse()), rows);
});

test('withdrawn or ambiguous variants and missing images cannot become featured offers', () => {
  const [a, b, c, d] = featuredWholesaleIds;
  assert.deepEqual(
    selectFeaturedWholesaleOffers([
      offer(a, { availability: 'UNAVAILABLE' }),
      offer(b, { variantConfirmationRequired: true }),
      offer(c, { image: null }),
      offer(d),
    ]).map((o) => o.offerId),
    [d],
  );
  assert.deepEqual(selectFeaturedWholesaleOffers([offer('unselected')]), []);
});

test('unpublished prices remain null in merchandising instead of acquiring a made-up price', () => {
  const current = offer(featuredWholesaleIds[0], {
    perPhoneNgn: null,
    cartonNgn: null,
  });
  assert.deepEqual(selectFeaturedWholesaleOffers([current]), [current]);
});

test('memory labels distinguish RAM from storage and storage order handles terabytes', () => {
  assert.equal(wholesaleMemoryLabel('8+256GB'), '8GB RAM · 256GB storage');
  assert.equal(wholesaleMemoryLabel('12+1TB'), '12GB RAM · 1TB storage');
  assert.deepEqual(
    ['1TB', '128GB', '512GB', '64GB'].sort(
      (a, b) => wholesaleStorageGb(a) - wholesaleStorageGb(b),
    ),
    ['64GB', '128GB', '512GB', '1TB'],
  );
});
