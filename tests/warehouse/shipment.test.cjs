const { test } = require('node:test');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
const shipment = {};
new Function(
  'exports',
  ts.transpileModule(fs.readFileSync('lib/warehouse/shipment.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
)(shipment);
const route = (id, name, unit = 'KG', country = 'Nigeria') => ({
  id,
  name,
  unit,
  country,
  countryId: country,
  rate: '14',
  currency: 'USD',
});
test('normal air shipments inherit the exact service and Sure Imports arrival point', () => {
  const routes = [
    route('express', 'EXPRESS_SHIPPING'),
    route('normal', 'NORMAL_SHIPPING'),
  ];
  const saved = {
    country: 'Nigeria',
    planId: 'normal',
    planName: 'NORMAL_SHIPPING',
    unit: 'KG',
    destination: 'Sure Imports Lagos office',
  };
  const result = shipment.requestedShipmentDefaults(saved, routes);
  assert.equal(result.planId, 'normal');
  assert.equal(result.method, 'AIR');
  assert.equal(result.unit, 'KG');
  assert.equal(result.destination, 'Sure Imports Lagos office');
  assert(!('shipper' in result));
});
test('Nigeria and Ghana sea shipments stay CBM; a configured overseas KG route stays KG', () => {
  for (const [country, unit] of [
    ['Nigeria', 'CBM'],
    ['Ghana', 'CBM'],
    ['United Kingdom', 'KG'],
  ]) {
    const saved = {
      country,
      planId: 'sea',
      planName: 'SEA_SHIPPING',
      unit,
      destination: country,
    };
    const result = shipment.requestedShipmentDefaults(saved, [
      route('air', 'NORMAL_SHIPPING'),
      route('sea', 'SEA_SHIPPING', unit, country),
    ]);
    assert.equal(result.method, 'SEA');
    assert.equal(result.planId, 'sea');
    assert.equal(result.unit, unit);
  }
});
test('a retired or missing requested route never falls back to an unrelated air service', () => {
  const saved = {
    country: 'Nigeria',
    planId: 'retired',
    planName: 'SEA_SHIPPING',
    unit: 'CBM',
    destination: 'Sure Imports Lagos office',
  };
  const result = shipment.requestedShipmentDefaults(saved, [
    route('air', 'NORMAL_SHIPPING'),
  ]);
  assert.equal(result.method, 'SEA');
  assert.equal(result.planId, '');
  assert.equal(result.route, undefined);
});
