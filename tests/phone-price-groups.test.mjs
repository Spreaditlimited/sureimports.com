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

test('Pixel 7 and Pixel 7 Pro remain separate', () => {
  assert.deepEqual(groupFor('Google Pixel 7 128GB - Refurbished'), [
    'Google Pixel 7',
  ]);
  assert.deepEqual(groupFor('Google Pixel 7 Pro 256GB - Refurbished'), [
    'Google Pixel 7 Pro',
  ]);
});

test('every live Pixel model family maps to one price section', () => {
  for (const model of [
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
  ]) {
    assert.deepEqual(groupFor(`${model} 256GB - Refurbished`), [model]);
  }
});
