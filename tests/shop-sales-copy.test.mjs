import test from 'node:test';
import assert from 'node:assert/strict';
import fixtures from './fixtures/shop-sales-copy-inputs.json' with { type: 'json' };
import facts from '../lib/shop/sales-copy-catalogue.json' with { type: 'json' };
import { productSalesCopy } from '../lib/shop/sales-copy.ts';
import { phoneSalesProfiles } from '../lib/shop/sales-profiles.ts';
import { laptopSalesProfiles } from '../lib/shop/laptop-sales-profiles.ts';
import { phoneSalesNarratives } from '../lib/shop/phone-sales-narratives.ts';
import { laptopSalesNarratives } from '../lib/shop/laptop-sales-narratives.ts';

test('the audited catalogue has model-specific seller copy for every phone and laptop', () => {
  assert.equal(Object.keys(facts).length, 166);
  const publicOverviews = new Set();
  for (const [id, fact] of Object.entries(facts)) {
    const profile =
      fact.category === 'phone'
        ? phoneSalesProfiles[fact.model]
        : laptopSalesProfiles[fact.profile];
    assert.ok(profile, fact.model);
    const narrative = (
      fact.category === 'phone' ? phoneSalesNarratives : laptopSalesNarratives
    )[id];
    assert.ok(narrative && narrative.split(/\s+/).length >= 60, id);
    assert.equal(narrative.split('\n\n').length, 2, id);
    if (id !== 'STORE1753338854774') {
      assert.ok(!publicOverviews.has(narrative), 'Duplicate overview: ' + id);
      publicOverviews.add(narrative);
    }
    assert.ok(profile.benefits.length >= 4, fact.model);
    assert.ok(profile.specifications.length >= 1, fact.model);
  }
  assert.equal(publicOverviews.size, 165);
});

test('rewrites descriptions, features and specifications together without changing the source record', () => {
  for (const product of fixtures) {
    const before = structuredClone(product);
    const copy = productSalesCopy(product);
    assert.ok(copy, product.productName);
    assert.match(copy.description, /[Oo]ur /);
    assert.doesNotMatch(
      copy.description,
      /make up this configuration|Place your order here and we will handle/,
    );
    assert.match(copy.specifications, /Sold and supplied by: Sure Imports/);
    assert.match(copy.specifications, /10–15 business days/);
    assert.doesNotMatch(
      JSON.stringify(copy),
      /undefined|NaN|eBay|Quora|zero lag|battery health, screen wear|What to check/,
    );
    assert.deepEqual(product, before);
  }
});

test('later admin changes to any audited copy or identity field take precedence', () => {
  const original = fixtures[0];
  for (const key of [
    'productName',
    'productCategory',
    'productDescription',
    'productFeature',
    'productSpecification',
    'productCondition',
  ]) {
    assert.equal(
      productSalesCopy({ ...original, [key]: 'Admin replacement' }),
      null,
      key,
    );
  }
  assert.equal(
    productSalesCopy({ ...original, pidProduct: 'NEW_PRODUCT' }),
    null,
  );
  assert.equal(
    productSalesCopy({ ...original, productStatus: 'unavailable' }),
    null,
  );
  assert.equal(
    productSalesCopy({ ...original, productCondition: 'OPEN_BOX' }),
    null,
  );
});

test('new condition, RAM, terabyte capacity and warranty remain specific to the product', () => {
  const phone = fixtures.find((p) => p.pidProduct === 'STORE1797523044202');
  const tb = productSalesCopy(phone);
  assert.match(tb.specifications, /Storage: 1TB/);
  assert.match(tb.specifications, /SIM: 2 SIMs/);
  const brandNew = productSalesCopy(
    fixtures.find((p) => p.productCondition === 'BRAND_NEW'),
  );
  assert.equal(brandNew.condition, 'Brand new');
  assert.doesNotMatch(brandNew.description, /refurbished/);
  const laptop = productSalesCopy(
    fixtures.find((p) => p.pidProduct === 'STORE1750672087760'),
  );
  assert.match(laptop.description, /8GB unified memory/);
  assert.match(laptop.specifications, /Memory: 8GB/);
  assert.match(laptop.specifications, /3-month limited warranty/);
  assert.doesNotMatch(laptop.features, /phone case/);
});

test('conflicting hardware claims are not carried into rewritten specifications', () => {
  const msi = productSalesCopy(
    fixtures.find((p) => p.pidProduct === 'STORE1756494562232'),
  );
  assert.doesNotMatch(msi.specifications, /RTX 1660|GTX 1660 Ti/);
  assert.match(msi.specifications, /exact NVIDIA model confirmed/);
  const ambiguous = Object.values(facts).find(
    (p) => p.profile === 'pro-14-2021',
  );
  assert.doesNotMatch(ambiguous.processor, /^Apple M1$/);
  const storage = Object.values(facts).find((p) => p.profile === 'envy-13');
  assert.equal(storage.storagePending, true);
});
