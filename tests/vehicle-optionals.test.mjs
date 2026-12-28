import test from 'node:test';
import assert from 'node:assert/strict';
import {
  priceVehicleWithOptionals,
  vehicleOptionalPrice,
  vehicleOptionalIds,
  requestedVehicleOptionals,
  validVehicleOptional,
} from '../lib/vehicles/policy.ts';
import { readVehicleDraft } from '../lib/vehicles/requestDraft.ts';
const camera = {
  id: '360-camera',
  name: '360° camera',
  supplierPrice: 5000,
  currency: 'RMB',
  priceConfirmed: true,
};
const v = {
  id: '330-km',
  name: '330 km',
  manufacturerRmb: 67383,
  lengthMm: 4050,
  widthMm: 1758,
  heightMm: 1580,
  pricingRates: { markupPercent: 10, ngnPerRmb: 230, ngnPerCbm: 600000 },
  optionals: [camera],
};
const defaults = {
  markupPercent: 20,
  ngnPerRmb: 240,
  ngnPerUsd: 1600,
  ngnPerCbm: 500000,
};
test('extras default to none and use the selected configuration rates', () => {
  assert.equal(priceVehicleWithOptionals(v, defaults).totalNgn, 23797564.2);
  assert.equal(vehicleOptionalPrice(camera, v, defaults), 1265000);
  assert.equal(
    priceVehicleWithOptionals(v, defaults, 1, ['360-camera']).totalNgn,
    25062564.2,
  );
  assert.equal(
    priceVehicleWithOptionals({ ...v, manufacturerRmb: 73495 }, defaults, 1, [
      '360-camera',
    ]).totalNgn,
    26608900.2,
  );
});
test('fleet invoices multiply extras once per car and retain separate vehicle/shipping amounts', () => {
  const q = priceVehicleWithOptionals(v, defaults, 2, ['360-camera']);
  assert.equal(q.optionalsNgn, 2530000);
  assert.equal(q.totalNgn, 50125128.4);
  assert.equal(q.vehicleNgn, 34095798);
  assert.equal(q.shippingNgn, 13499330.4);
  assert.deepEqual(q.options, [
    {
      id: '360-camera',
      name: '360° camera',
      unitNgn: 1265000,
      quantity: 2,
      totalNgn: 2530000,
    },
  ]);
  assert.equal(
    Math.round((q.vehicleNgn + q.shippingNgn + q.optionalsNgn) * 100),
    Math.round(q.totalNgn * 100),
  );
});
test('forged, duplicate, removed and unconfirmed extras cannot produce quotes', () => {
  for (const ids of [
    ['360-camera', '360-camera'],
    ['not-offered'],
    { id: '360-camera' },
    ['<script>'],
  ])
    assert.throws(() => priceVehicleWithOptionals(v, defaults, 1, ids));
  assert.throws(() =>
    priceVehicleWithOptionals({ ...v, optionals: [] }, defaults, 1, [
      '360-camera',
    ]),
  );
  assert.throws(() =>
    priceVehicleWithOptionals(
      { ...v, optionals: [{ ...camera, priceConfirmed: false }] },
      defaults,
      1,
      ['360-camera'],
    ),
  );
});
test('missing and invalid prices fail closed, and USD extras use USD conversion', () => {
  assert.equal(
    vehicleOptionalPrice({ ...camera, supplierPrice: 0 }, v, defaults),
    null,
  );
  assert.equal(validVehicleOptional({ ...camera, name: '' }), false);
  assert.equal(
    validVehicleOptional({
      ...camera,
      supplierPrice: null,
      priceConfirmed: false,
    }),
    true,
  );
  assert.equal(
    vehicleOptionalPrice(
      { ...camera, currency: 'USD', supplierPrice: 100 },
      { ...v, pricingRates: undefined },
      defaults,
    ),
    192000,
  );
  assert.equal(
    vehicleOptionalPrice(
      { ...camera, currency: 'USD', supplierPrice: 100 },
      v,
      defaults,
    ),
    null,
  );
});
test('authentication drafts preserve selected extras and reject malformed selections', () => {
  const d = {
    modelSlug: 'wuling-bingo-pro',
    variantId: '330-km',
    quantity: 2,
    requestKey: 'draft-1',
    customerName: 'Customer',
    phone: '+2348000000000',
    notes: '',
    whatsappConsent: false,
    selectedOptionalIds: ['360-camera'],
  };
  assert.deepEqual(readVehicleDraft(JSON.stringify(d)), d);
  assert.equal(
    readVehicleDraft(
      JSON.stringify({
        ...d,
        selectedOptionalIds: ['360-camera', '360-camera'],
      }),
    ),
    null,
  );
  assert.deepEqual(vehicleOptionalIds(undefined), []);
  assert.deepEqual(requestedVehicleOptionals(null), []);
  assert.deepEqual(
    requestedVehicleOptionals([
      { id: '360-camera', name: '360° camera', supplierPrice: 5000 },
    ]),
    [{ id: '360-camera', name: '360° camera' }],
  );
});
