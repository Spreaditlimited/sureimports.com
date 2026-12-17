import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectionVehicle,
  selectFeaturedVehicles,
  vehicleCardSummary,
} from '../lib/vehicles/merchandising.ts';

const variant = (overrides = {}) => ({
  name: 'Standard',
  seats: 5,
  rangeKm: null,
  price: null,
  indicativePrice: null,
  ...overrides,
});
const model = (slug, category, variants) => ({
  slug,
  category,
  images: ['https://example.com/car.jpg'],
  variants,
});

test('featured selection respects the curated order and skips incomplete listings', () => {
  const city = model('changan-lumin', 'City cars', [variant()]);
  const suv = model('byd-yuan-plus', 'SUVs', [variant()]);
  assert.deepEqual(
    selectFeaturedVehicles([
      city,
      { ...model('ruichi-ec75', 'Cargo vans', [variant()]), images: [] },
      suv,
      model('ruichi-r5', 'Passenger vans', []),
    ]),
    [suv, city],
  );
});

test('collection photos belong to vehicles with a configuration matching the linked use', () => {
  const cargo = model('ruichi-ec75', 'Cargo vans', [variant({ seats: 2 })]);
  const passenger = model('ruichi-r5', 'Passenger vans', [
    variant({ seats: 9 }),
  ]);
  const city = model('changan-lumin', 'City cars', [variant({ seats: 4 })]);
  assert.equal(
    collectionVehicle([cargo, passenger], 'delivery', passenger.slug),
    cargo,
  );
  assert.equal(
    collectionVehicle([cargo, passenger], 'passengers', cargo.slug),
    passenger,
  );
  assert.equal(collectionVehicle([city], 'family', city.slug), undefined);
});

test('card prices use current landed totals and never substitute vehicle-only reference prices', () => {
  const exact = variant({ price: { totalNgn: 30000000 }, rangeKm: 430 });
  const reference = variant({
    indicativePrice: {
      landedMinNgn: 35000000,
      landedMaxNgn: 45000000,
    },
  });
  assert.deepEqual(vehicleCardSummary([exact, reference]), {
    minimum: 30000000,
    maximum: 45000000,
    indicative: true,
    range: 430,
  });
  assert.deepEqual(
    vehicleCardSummary([
      variant({
        indicativePrice: {
          vehicleMinNgn: 20000000,
          vehicleMaxNgn: 30000000,
          landedMinNgn: null,
          landedMaxNgn: null,
        },
      }),
    ]),
    { minimum: null, maximum: null, indicative: false, range: null },
  );
  exact.price.totalNgn = 32000000;
  assert.equal(vehicleCardSummary([exact]).minimum, 32000000);
  assert.equal(vehicleCardSummary([exact]).indicative, false);
});
