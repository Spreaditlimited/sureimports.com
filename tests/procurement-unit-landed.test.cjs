const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./warehouse/retention-loader.cjs');
const { unitLandedEstimates } = load('lib/procurement/unitLandedEstimate.ts');
const line = (
  id,
  price,
  quantity,
  measure,
  delivery = null,
  category = 'OTHER',
) => ({
  pidProduct: id,
  productPrice: price,
  productQuantity: quantity,
  shippingMeasurePerUnit: measure,
  productWeight: measure,
  domesticDeliveryCost: delivery,
  productCategory: category,
});
const base = {
  products: [],
  productsTotalUsd: 0,
  grandTotalUsd: 0,
  domesticShippingUsd: 0,
  estimatedShippingUsd: 0,
  usesMeasurementPricing: true,
  deviceShipping: null,
  ngnPerUsd: 1000,
};
const near = (actual, expected) =>
  assert(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
test('one product includes goods, total supplier delivery, fees and international shipping per unit', () => {
  const result = unitLandedEstimates({
    ...base,
    products: [line('a', 10, 10, 2, 20)],
    productsTotalUsd: 100,
    domesticShippingUsd: 20,
    estimatedShippingUsd: 60,
    grandTotalUsd: 170,
  });
  near(result.a, 17);
});
test('mixed products allocate delivery per line and freight by total estimated weight or CBM', () => {
  const products = [line('a', 10, 10, 1, 20), line('b', 50, 2, 5, 0)];
  const result = unitLandedEstimates({
    ...base,
    products,
    productsTotalUsd: 200,
    domesticShippingUsd: 20,
    estimatedShippingUsd: 60,
    grandTotalUsd: 280,
  });
  near(result.a, 15);
  near(result.b, 65);
  near(result.a * 10 + result.b * 2, 280);
});
test('Nigeria device rates are applied per device rather than by weight or product value', () => {
  const result = unitLandedEstimates({
    ...base,
    products: [
      line('phone', 100, 2, 99, 0, 'PHONE'),
      line('laptop', 200, 1, 99, 0, 'LAPTOP'),
      line('other', 10, 10, 1, 0),
    ],
    productsTotalUsd: 500,
    estimatedShippingUsd: 150,
    grandTotalUsd: 700,
    deviceShipping: {
      enabled: true,
      phoneRateNgn: 25000,
      laptopRateNgn: 50000,
    },
  });
  near(result.phone, 135);
  near(result.laptop, 270);
  near(result.other, 16);
  near(result.phone * 2 + result.laptop + result.other * 10, 700);
});
test('saved historical totals stay reconciled even if individual estimates differ', () => {
  const result = unitLandedEstimates({
    ...base,
    products: [line('a', 700, 2, 0, null), line('b', 350, 4, 0, null)],
    productsTotalUsd: 400,
    domesticShippingUsd: 5,
    estimatedShippingUsd: 50,
    grandTotalUsd: 497,
  });
  near(result.a * 2 + result.b * 4, 497);
});
test('unknown or free supplier delivery adds no invented charge; no inputs are mutated', () => {
  const input = {
    ...base,
    products: [line('a', '10', '2', '1', null), line('b', 10, 2, 1, 0)],
    productsTotalUsd: 40,
    grandTotalUsd: 44,
  };
  const before = JSON.stringify(input);
  const result = unitLandedEstimates(input);
  near(result.a, 11);
  near(result.b, 11);
  assert.equal(JSON.stringify(input), before);
});
test('zero quantity and unavailable totals never produce Infinity or a misleading zero estimate', () => {
  assert.deepEqual(unitLandedEstimates(base), {});
  assert.deepEqual(
    unitLandedEstimates({
      ...base,
      products: [line('a', 10, 0, 1)],
      grandTotalUsd: 20,
    }),
    {},
  );
  assert.deepEqual(
    unitLandedEstimates({
      ...base,
      products: [line('a', 10, 2, 1)],
      grandTotalUsd: NaN,
    }),
    {},
  );
});
