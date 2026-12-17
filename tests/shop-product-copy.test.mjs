import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanProductCopy,
  productCopyLines,
} from '../lib/shop/product-copy.ts';

test('legacy phone HTML becomes readable text without rendering markup', () => {
  const raw =
    '<p data-phone-specs="verified"><strong>RAM:</strong> 4GB &nbsp; <strong>Screen size:</strong> 6.1 in</p>Refurbished iPhone 13';
  assert.equal(
    cleanProductCopy(raw),
    'RAM: 4GB Screen size: 6.1 in\nRefurbished iPhone 13',
  );
});

test('features and specifications become distinct readable lines', () => {
  assert.deepEqual(
    productCopyLines('1. 256GB storage\r\n2. Refurbished\n• Nigeria delivery'),
    ['256GB storage', 'Refurbished', 'Nigeria delivery'],
  );
});

test('markup is not executable content', () => {
  assert.equal(cleanProductCopy('<script>alert(1)</script>safe'), 'safe');
});

test('screen sizes and decimal specifications are not mistaken for numbered list markers', () => {
  assert.deepEqual(
    productCopyLines(
      '13.3-inch Retina display\n6.1-inch OLED\n1. 256GB storage\n4.Crisp display',
    ),
    [
      '13.3-inch Retina display',
      '6.1-inch OLED',
      '256GB storage',
      'Crisp display',
    ],
  );
});
