import test from 'node:test';
import assert from 'node:assert/strict';
import { phonePriceGroups } from '../lib/shop/phone-price-groups.ts';

const groupFor = (name) =>
  phonePriceGroups
    .filter((group) => group.pattern.test(name))
    .map((group) => group.model);

test('model price groups do not mix standard, Pro and Pro Max variants', () => {
  assert.deepEqual(groupFor('iPhone 14 128GB — Refurbished'), ['iPhone 14']);
  assert.deepEqual(groupFor('iPhone 14 Pro 128GB — Refurbished'), [
    'iPhone 14 Pro',
  ]);
  assert.deepEqual(groupFor('iPhone 14 Pro Max 256GB — Refurbished'), [
    'iPhone 14 Pro Max',
  ]);
});

test('Pixel 8 and Pixel 8 Pro remain separate', () => {
  assert.deepEqual(groupFor('Google Pixel 8 128GB - Refurbished'), [
    'Google Pixel 8',
  ]);
  assert.deepEqual(groupFor('Google Pixel 8 Pro 128GB - Refurbished'), [
    'Google Pixel 8 Pro',
  ]);
});
