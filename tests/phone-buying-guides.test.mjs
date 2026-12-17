import test from 'node:test';
import assert from 'node:assert/strict';
import { phoneBuyingGuides } from '../lib/shop/phone-buying-guides.ts';
import { buyingGuideVariants } from '../lib/shop/phone-guide-variants.ts';
import {
  guideModelProducts,
  matchingGuidePrices,
} from '../lib/shop/phone-guide-products.ts';
import { phoneNetworkAssurance } from '../lib/shop/phone-assurance.ts';

test('all eleven existing models have individual seller guidance and storage copy', () => {
  assert.equal(Object.keys(phoneBuyingGuides).length, 11);
  const intros = new Set();
  const storageCopy = new Set();
  for (const [slug, g] of Object.entries(phoneBuyingGuides)) {
    intros.add(g.intro);
    assert.equal(g.why.length, 3, slug);
    assert.equal(g.everyday.length, 2, slug);
    assert.equal(g.comparison.length, 3, slug);
    assert.equal(g.faqs.length, 3, slug);
    assert.match(g.faqs[0].answer, /fully unlocked/);
    assert.match(g.faqs[0].answer, /Nigerian/);
    const text = [
      g.intro,
      ...g.why,
      ...g.everyday,
      ...g.comparison,
      ...g.faqs.map((f) => f.answer),
    ].join(' ');
    assert.doesNotMatch(
      text,
      /supplier unit|stock photo|confirm.*carrier compatibility|guaranteed battery|100% battery|factory-new battery/i,
      slug,
    );
    for (const [capacity, v] of Object.entries(buyingGuideVariants(slug))) {
      assert.ok(v.overview.includes(phoneNetworkAssurance), slug);
      assert.ok(!storageCopy.has(v.overview), slug + capacity);
      storageCopy.add(v.overview);
    }
  }
  assert.equal(intros.size, 11);
  assert.equal(storageCopy.size, 24);
});

const p = (id, name, price, status = 'available') => ({
  pidProduct: id,
  productName: name,
  productPrice: price,
  productStatus: status,
});
test('model selection preserves storage ownership, visible availability and the Pixel redirect', () => {
  const products = [
    p('pro', 'iPhone 12 Pro 128GB', 300),
    p('max', 'iPhone 12 Pro Max 128GB', 400),
    p('paused', 'iPhone 12 Pro 256GB', 350, 'paused'),
    p('none', 'iPhone 12 Pro 512GB', 0),
    p('bad', 'iPhone 12 Pro 512GB', Infinity),
  ];
  assert.deepEqual(
    guideModelProducts(products, 'iPhone 12 Pro').map((p) => p.pidProduct),
    ['pro'],
  );
  assert.deepEqual(
    guideModelProducts(products, 'iPhone 12 Pro Max').map((p) => p.pidProduct),
    ['max'],
  );
  assert.deepEqual(
    guideModelProducts(
      [
        p('STORE1753338854774', 'Google Pixel 9 Pro 256GB', 400),
        p('primary', 'Google Pixel 9 Pro 256GB', 400),
      ],
      'Google Pixel 9 Pro',
    ).map((p) => p.pidProduct),
    ['primary'],
  );
});

test('matching storage prices and differences follow current records and do not invent absent offers', () => {
  const own = [p('a', 'iPhone 13 128GB', 300), p('b', 'iPhone 13 256GB', 400)];
  const other = [p('c', 'iPhone 14 128GB', 350)];
  assert.equal(matchingGuidePrices(own, other)[0].difference, 50);
  assert.equal(matchingGuidePrices(own, other)[1].alternative, undefined);
  own[0].productPrice = 370;
  assert.equal(matchingGuidePrices(own, other)[0].difference, -20);
  assert.equal(matchingGuidePrices(own, other)[1].difference, null);
});

test('technical buying distinctions survive the seller rewrite', () => {
  const max = phoneBuyingGuides['iphone-14-pro-max'];
  assert.match(max.variants[128].paragraphs.join(' '), /1080p at 30/);
  assert.match(max.variants[256].paragraphs.join(' '), /4K at 30/);
  assert.match(
    phoneBuyingGuides['iphone-12-pro'].comparison.join(' '),
    /not a dedicated 5x/,
  );
  assert.match(
    phoneBuyingGuides['samsung-galaxy-s22-ultra'].why.join(' '),
    /separate 3x and 10x telephoto/,
  );
  assert.match(
    phoneBuyingGuides['google-pixel-9-pro'].why.join(' '),
    /16GB RAM/,
  );
});
