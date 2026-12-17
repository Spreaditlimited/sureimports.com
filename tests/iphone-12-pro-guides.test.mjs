import test from 'node:test';
import assert from 'node:assert/strict';
import {
  iphone12ProGuides,
  iphone12ProGuideForName,
  iphone12ProStorage,
  iphone12ProListedVariants,
  iphone12ProPriceData,
} from '../lib/shop/iphone-12-pro.ts';
import { phoneEditorialCopy } from '../lib/shop/phone-editorial.ts';
import { canApplyIphone12ProEditorial } from '../lib/shop/iphone-12-pro-copy.ts';
import { phonePriceGroups } from '../lib/shop/phone-price-groups.ts';

test('Pro, Pro Max and standard iPhone intent remain separate at every supported capacity', () => {
  for (const storage of [128, 256, 512]) {
    for (const [slug, guide] of Object.entries(iphone12ProGuides)) {
      const name = `${guide.model} ${storage}GB — Refurbished`;
      assert.equal(iphone12ProStorage(name), storage);
      assert.equal(iphone12ProGuideForName(name).slug, slug);
      assert.deepEqual(
        phonePriceGroups
          .filter((g) => g.pattern.test(name))
          .map((g) => g.model),
        [guide.model],
      );
    }
  }
  for (const name of [
    'iPhone 12 128GB',
    'iPhone 13 Pro 128GB',
    'iPhone 12 Pro Max 64GB',
    'iPhone 12 Pro 1TB',
    'iPhone 12 Pro Max 128GBCase',
  ]) {
    assert.equal(iphone12ProGuideForName(name), undefined);
  }
});

test('model price lists exclude unavailable, other-status and unpriced variants and sort by capacity', () => {
  const records = [
    {
      productName: 'iPhone 12 Pro 512GB',
      productStatus: 'available',
      productPrice: 529000,
    },
    {
      productName: 'iPhone 12 Pro 128GB',
      productStatus: null,
      productPrice: 483000,
    },
    {
      productName: 'iPhone 12 Pro Max 256GB',
      productStatus: 'available',
      productPrice: 598000,
    },
    {
      productName: 'iPhone 12 Pro 256GB',
      productStatus: 'UNAVAILABLE',
      productPrice: 506000,
    },
    {
      productName: 'iPhone 12 Pro 256GB',
      productStatus: 'paused',
      productPrice: 506000,
    },
    {
      productName: 'iPhone 12 Pro 256GB',
      productStatus: 'available',
      productPrice: null,
    },
  ];
  assert.deepEqual(
    iphone12ProListedVariants(records, 'iphone-12-pro').map((p) =>
      iphone12ProStorage(p.productName),
    ),
    [128, 512],
  );
  assert.equal(
    iphone12ProListedVariants(records, 'iphone-12-pro-max').length,
    1,
  );
});

test('six storage pages have distinct overviews and explain capacity without upgrading the camera', () => {
  const descriptions = [];
  const metas = [];
  for (const guide of Object.values(iphone12ProGuides))
    for (const storage of [128, 256, 512]) {
      const variant = guide.variants[storage];
      const copy = phoneEditorialCopy({
        productName: `${guide.model} ${storage}GB — Refurbished`,
        productCategory: 'phone',
        productCondition: 'PRE_OWNED',
        productStatus: 'available',
      });
      assert.equal(copy.description, variant.overview);
      descriptions.push(copy.description);
      metas.push(variant.meta);
      assert.ok(copy.description.length > 1000);
      assert.doesNotMatch(
        copy.description,
        /₦|guaranteed battery|UK-used unit/,
      );
    }
  assert.equal(new Set(descriptions).size, 6);
  assert.equal(new Set(metas).size, 6);
  assert.match(
    iphone12ProGuides['iphone-12-pro-max'].sections[1].paragraphs.join(' '),
    /not a (?:dedicated )?5x telephoto/,
  );
});

test('a later admin change to any editorial field prevents replacement of the complete copy', () => {
  // This reconstructs one exact, publicly audited stored baseline. It is not
  // regenerated from the new overlay, so accidental policy changes are visible.
  const product = {
    pidProduct: 'STORE1743679158702',
    productName: 'iPhone 12 Pro 128GB — Refurbished',
    productDescription:
      'The iPhone 12 Pro keeps the 6.1-inch size but adds a telephoto camera and LiDAR scanner to the standard iPhone 12 design. Choose it when the extra camera options matter more than simply buying the least expensive iPhone in this generation.\n\nRefurbished iPhone 12 Pro with 128GB storage. 128GB is a practical starting point for apps, photos and everyday video; frequent large video recording may call for more space. We will confirm the SIM arrangement and Nigerian network compatibility of the supplier variant before fulfilment. Sure Imports sources this phone from China on order. The displayed Naira price includes delivery to your address in Nigeria. A screen protector and phone case are included at no extra cost.',
    productFeature:
      '6.1-inch Super Retina XDR display\nTelephoto camera\nLiDAR scanner\n128GB storage\nRefurbished condition\nComplimentary screen protector and phone case\nNigeria doorstep delivery included in the displayed price',
    productSpecification:
      'Model: iPhone 12 Pro\nStorage: 128GB\nCondition: Refurbished\nColour: Confirm available options before ordering\nSIM: Confirm the supplier variant before ordering\nSource: China, procured on order\nDelivery destination: Customer address in Nigeria',
  };
  assert.equal(canApplyIphone12ProEditorial(product), true);
  for (const field of [
    'productDescription',
    'productFeature',
    'productSpecification',
  ]) {
    assert.equal(
      canApplyIphone12ProEditorial({
        ...product,
        [field]: `${product[field]}\nAdmin update`,
      }),
      false,
      field,
    );
  }
  assert.equal(
    canApplyIphone12ProEditorial({ ...product, pidProduct: 'new-product-id' }),
    false,
  );
});

test('prices, ranges and matching-storage differences follow changed catalogue records', () => {
  const records = [
    {
      productName: 'iPhone 12 Pro 128GB',
      productStatus: null,
      productPrice: 483000,
    },
    {
      productName: 'iPhone 12 Pro 256GB',
      productStatus: 'available',
      productPrice: 506000,
    },
    {
      productName: 'iPhone 12 Pro Max 128GB',
      productStatus: 'available',
      productPrice: 556600,
    },
  ];
  const before = iphone12ProPriceData(records, 'iphone-12-pro');
  assert.equal(before.low, 483000);
  assert.equal(before.high, 506000);
  assert.equal(before.comparison[0].difference, 73600);
  const changed = records.map((product, index) =>
    index === 0 ? { ...product, productPrice: 520000 } : product,
  );
  const after = iphone12ProPriceData(changed, 'iphone-12-pro');
  assert.equal(after.low, 506000);
  assert.equal(after.high, 520000);
  assert.equal(after.variants[0].productPrice, 520000);
  assert.equal(after.comparison[0].difference, 36600);
  assert.equal(after.comparison[1].difference, null);
  const unavailable = iphone12ProPriceData(
    changed.map((product) => ({ ...product, productStatus: 'unavailable' })),
    'iphone-12-pro',
  );
  assert.equal(unavailable.low, null);
  assert.equal(unavailable.high, null);
});
