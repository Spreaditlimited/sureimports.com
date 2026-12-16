import test from 'node:test';
import assert from 'node:assert/strict';
import {
  priorityTwoGuides,
  priorityTwoGuideForName,
  priorityTwoStorage,
} from '../lib/shop/priority-two-guides.ts';
import { phoneEditorialCopy } from '../lib/shop/phone-editorial.ts';

test('Priority 2 guides match only their exact model families', () => {
  assert.deepEqual(Object.keys(priorityTwoGuides).sort(), [
    'google-pixel-8',
    'google-pixel-8-pro',
    'iphone-14-pro',
    'iphone-15',
    'iphone-16',
  ]);
  assert.equal(
    priorityTwoGuideForName('iPhone 14 Pro Max 128GB — Refurbished'),
    undefined,
  );
  assert.equal(
    priorityTwoGuideForName('Google Pixel 8 Pro 128GB — Refurbished')?.slug,
    'google-pixel-8-pro',
  );
  assert.equal(
    priorityTwoGuideForName('Google Pixel 8 128GB — Refurbished')?.slug,
    'google-pixel-8',
  );
});

test('every Priority 2 storage variant has distinct substantive copy', () => {
  const descriptions = [];
  for (const guide of Object.values(priorityTwoGuides)) {
    assert.ok(guide.value.join(' ').length > 450, guide.model);
    assert.ok(guide.comparison.join(' ').length > 350, guide.model);
    for (const storage of [128, 256]) {
      const name = `${guide.model} ${storage}GB — Refurbished`;
      assert.equal(priorityTwoStorage(name), storage);
      const variant = guide.variants[storage];
      assert.ok(variant.overview.length > 650, name);
      assert.ok(variant.decision.length > 75, name);
      assert.equal(variant.checks.length, 3, name);
      const rendered = phoneEditorialCopy({
        productName: name,
        productCategory: 'phone',
        productCondition: 'PRE_OWNED',
        productStatus: 'available',
      });
      assert.equal(rendered.description, variant.overview, name);
      descriptions.push(rendered.description);
    }
  }
  assert.equal(new Set(descriptions).size, 10);
});
