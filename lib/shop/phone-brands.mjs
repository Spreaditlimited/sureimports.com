export const phoneBrands = Object.freeze({
  iphone: 'iPhone',
  samsung: 'Samsung',
  pixel: 'Google Pixel',
});

export function isPhoneBrand(value) {
  return typeof value === 'string' && Object.hasOwn(phoneBrands, value);
}

export function phoneBrandKey(product) {
  const name = String(product.productName || '');
  const brand = String(product.productBrand || '');
  if (/\biphone\b/i.test(name)) return 'iphone';
  if (/\bpixel\b/i.test(name)) return 'pixel';
  if (/\bsamsung\b/i.test(`${brand} ${name}`)) return 'samsung';
  return null;
}
