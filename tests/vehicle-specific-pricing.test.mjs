import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  priceVehicle,
  canQuote,
  cloudinaryVehicleVideo,
  vehicleVideoUrl,
} from '../lib/vehicles/policy.ts';
const defaults = { markupPercent: 20, ngnPerRmb: 230, ngnPerCbm: 500000 };
const wuling = {
  id: '330-km',
  name: 'Flagship',
  manufacturerRmb: 67383,
  lengthMm: 4050,
  widthMm: 1758,
  heightMm: 1580,
  priceConfirmed: true,
  specificationsConfirmed: true,
  pricingRates: { markupPercent: 10, ngnPerRmb: 230, ngnPerCbm: 600000 },
};
test('Wuling uses its approved basis for both configurations and fleet quantities', () => {
  assert.deepEqual(priceVehicle(wuling, defaults), {
    cbm: 11.249442,
    vehicleNgn: 17047899,
    shippingNgn: 6749665.2,
    totalNgn: 23797564.2,
    quantity: 1,
  });
  assert.equal(
    priceVehicle({ ...wuling, manufacturerRmb: 73495 }, defaults).totalNgn,
    25343900.2,
  );
  assert.equal(priceVehicle(wuling, defaults, 3).totalNgn, 71392692.6);
  assert.equal(canQuote(wuling, defaults), true);
});
test('scoped rates do not change defaults, other vehicles or saved quotation snapshots', () => {
  const before = JSON.stringify(defaults);
  const saved = priceVehicle(wuling, defaults);
  assert.equal(
    priceVehicle({ ...wuling, pricingRates: undefined }, defaults).totalNgn,
    24222429,
  );
  defaults.ngnPerRmb = 240;
  assert.equal(priceVehicle(wuling, defaults).totalNgn, saved.totalNgn);
  defaults.ngnPerRmb = 230;
  assert.equal(JSON.stringify(defaults), before);
});
test('broken scoped pricing cannot silently charge global rates', () => {
  for (const pricingRates of [
    null,
    {},
    [],
    { ...wuling.pricingRates, markupPercent: -1 },
    { ...wuling.pricingRates, ngnPerCbm: 0 },
    { ...wuling.pricingRates, ngnPerRmb: Infinity },
    { ...wuling.pricingRates, ngnPerRmb: '230' },
  ]) {
    assert.equal(priceVehicle({ ...wuling, pricingRates }, defaults), null);
    assert.equal(canQuote({ ...wuling, pricingRates }, defaults), false);
  }
});
test('Cloudinary videos accept trusted HTTPS MP4 assets and reject other origins or schemes', () => {
  const good =
    'https://res.cloudinary.com/djprcwnsz/video/upload/v1790000000/sureimports/vehicles/wuling.mp4';
  assert.equal(cloudinaryVehicleVideo(good), good);
  assert.equal(vehicleVideoUrl(good), true);
  assert.equal(vehicleVideoUrl('https://youtu.be/abcdefghijk'), true);
  for (const bad of [
    'javascript:alert(1)',
    good.replace('https:', 'http:'),
    good.replace('res.cloudinary.com', 'res.cloudinary.com.evil.test'),
    good + '?x=1',
    good.replace('.mp4', '.svg'),
    good.replace('/video/', '/image/'),
    good.replace('https://', 'https://user@'),
  ])
    assert.equal(vehicleVideoUrl(bad), false);
});
test('public vehicle payload removes private custom pricing inputs', () => {
  assert.match(
    readFileSync(new URL('../lib/vehicles/data.ts', import.meta.url), 'utf8'),
    /pricingRates: _pricingRates/,
  );
});

test('optional supplier cost is stripped before the public payload is assembled', () => {
  const source = readFileSync(
    new URL('../lib/vehicles/data.ts', import.meta.url),
    'utf8',
  );
  assert.match(source, /optionals: _optionals/);
  assert.match(source, /unitNgn: vehicleOptionalPrice/);
});
