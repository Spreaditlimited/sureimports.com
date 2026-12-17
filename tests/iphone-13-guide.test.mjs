import test from 'node:test';
import assert from 'node:assert/strict';
import {
  iphone13Storage,
  iphone13VariantGuides,
  isIphone13,
} from '../lib/shop/iphone-13.ts';
import { phoneEditorialCopy } from '../lib/shop/phone-editorial.ts';

test('iPhone 13 guide matches exact active storage variants only', () => {
  assert.equal(isIphone13('iPhone 13 128GB — Refurbished'), true);
  assert.equal(isIphone13('iPhone 13 256GB — Refurbished'), true);
  assert.equal(isIphone13('iPhone 13 Pro 128GB — Refurbished'), false);
  assert.equal(iphone13Storage('iPhone 13 256GB — Refurbished'), 256);
});

test('128GB and 256GB iPhone 13 pages explain different buying decisions', () => {
  const copies = [128, 256].map((storage) =>
    phoneEditorialCopy({
      productName: `iPhone 13 ${storage}GB — Refurbished`,
      productCategory: 'phone',
      productCondition: 'PRE_OWNED',
      productStatus: 'available',
    }),
  );
  assert.equal(copies[0].description, iphone13VariantGuides[128].overview);
  assert.equal(copies[1].description, iphone13VariantGuides[256].overview);
  assert.notEqual(copies[0].description, copies[1].description);
  assert.match(copies[0].description, /128GB iPhone 13|128GB.*iPhone 13/);
  assert.match(copies[1].description, /256GB|extra capacity/i);
  assert.doesNotMatch(copies[1].description, /can cost less than/);
  assert.ok(
    copies.every((copy) =>
      /fully unlocked.*Nigerian mobile networks/s.test(copy.description),
    ),
  );
  assert.ok(copies.every((copy) => copy.description.length > 800));
});
