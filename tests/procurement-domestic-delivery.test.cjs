const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  ts = require('typescript');
function load(file, mocks = {}) {
  const out = {};
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(out, (id) =>
    id in mocks
      ? mocks[id]
      : id.startsWith('@/')
        ? load(path.resolve(id.slice(2) + '.ts'), mocks)
        : id.startsWith('.')
          ? load(path.resolve(path.dirname(file), id + '.ts'), mocks)
          : require(id),
  );
  return out;
}
const { deliveryAmount, domesticDeliverySummary } = load(
  'lib/procurement/domesticDelivery.ts',
);
test('zero means free; blank means unknown; invalid and oversized delivery amounts fail', () => {
  for (const value of ['', '  ', undefined, null])
    assert.equal(deliveryAmount(value), '');
  for (const value of ['0', 0, '0.00'])
    assert.equal(deliveryAmount(value), '0.00');
  for (const value of ['-1', 'NaN', '1e3', '1.001', '1000000000'])
    assert.throws(() => deliveryAmount(value));
});
test('delivery is summed once per line regardless of quantity, shared charge is recorded once, removed products are ignored', () => {
  const products = [
    { pidProduct: 'P1', productQuantity: 1000 },
    { pidProduct: 'P2', productQuantity: 50 },
  ];
  const d = {
    version: 2,
    currency: 'CNY',
    costs: { P1: '35', P2: '0', DELETED: '200' },
  };
  assert.deepEqual(domesticDeliverySummary(products, d, 'CNY', 7), {
    version: 2,
    complete: true,
    total: '35.00',
    usd: 5,
    costs: { P1: '35.00', P2: '0.00' },
  });
  assert.equal(
    domesticDeliverySummary(products, { ...d, currency: 'USD' }, 'USD', 7).usd,
    35,
  );
});
test('missing costs are explicitly unknown and mixed order/delivery currencies are rejected', () => {
  const p = [{ pidProduct: 'A' }, { pidProduct: 'B' }];
  assert.equal(
    domesticDeliverySummary(
      p,
      { version: 2, currency: 'USD', costs: { A: '0' } },
      'USD',
      7,
    ).complete,
    false,
  );
  assert.throws(
    () =>
      domesticDeliverySummary(
        p,
        { version: 2, currency: 'CNY', costs: {} },
        'USD',
        7,
      ),
    /same currency/,
  );
  assert.equal(domesticDeliverySummary(p, null, 'USD', 7).usd, 5);
});
function fixture({
  status = 'saved',
  currency = 'CNY',
  costs = { P1: '0' },
  hasDocument = true,
} = {}) {
  const order = {
    pidOrder: 'O',
    pidUser: 'U',
    status,
    currencyType: currency,
    destinationCountry: 'NG',
    shippingPlan: 'AIR',
    shippingPricingVersion: 2,
    shippingMeasurementUnit: 'KG',
    shippingRateSnapshot: 10,
    shippingRateCurrency: 'USD',
    productPricingVersion: 2,
    exchangeRate1: '1610',
    exchangeRate2: '7',
    exchangeRate3: '230',
    orderTotalCost: '130',
    orderShippingCost: '15',
    serviceCharge: '10',
    vat: '0',
    shippingAddress: 'Sure Imports Lagos',
    orderWeight: '1',
    shippingCost1: '0',
  };
  const product = {
    pidProduct: 'P1',
    productPrice: 70,
    productQuantity: 2,
    productCategory: 'OTHER',
    shippingMeasurePerUnit: 0.5,
  };
  const doc = hasDocument ? { version: 2, currency, costs } : null;
  const db = {
    orders: { findFirst: async () => order },
    products: { findMany: async () => [product] },
    country: { findUnique: async () => ({ countryName: 'Nigeria' }) },
    shippingplan: {
      findUnique: async () => ({
        shippingPlanName: 'NORMAL_SHIPPING',
        shippingPlanUnit: 'KG',
        shippingPlanRate: 10,
      }),
    },
    exchange_rate: {
      findUnique: async () => ({
        exNairaToDollar: 1610,
        exYuanToDollar: 8,
        exNairaToYuan: 230,
        service_charge: 10,
        vat: 0,
      }),
    },
    $queryRaw: async (strings) =>
      strings.join('').includes('procurement_operations')
        ? []
        : [{ procurementVatForeign: '0', exGbpPerUsd: '0.8' }],
  };
  const mocks = {
    '@/lib/prisma': { prisma: db },
    './domesticDeliveryStore': { readDomesticDelivery: async () => doc },
    '@/lib/procurement/trainingReward': {
      procurementTrainingReward: async () => null,
    },
    './deviceShippingSettings': { getDeviceShippingSettings: async () => null },
  };
  return {
    order,
    doc,
    run: () =>
      load(
        'lib/procurement/orderLifecycle.ts',
        mocks,
      ).getProcurementOrderLifecycle('O', 'U'),
  };
}
test('new CNY delivery uses system direct RMB/NGN pricing and does not earn purchasing fee', async () => {
  const free = await fixture().run(),
    charged = await fixture({ costs: { P1: '30' } }).run();
  assert.equal(free.domesticShippingCostUsd, 0);
  assert.equal(charged.domesticShippingCostUsd, (30 * 230) / 1610);
  assert.equal(charged.serviceChargeValueUsd, free.serviceChargeValueUsd);
  assert.equal(charged.domesticDeliveryCosts.P1, '30.00');
  assert.equal(charged.payment.isPayable, true);
});
test('new USD delivery is a line total; unknown delivery remains payable without a flat estimate', async () => {
  const charged = await fixture({
    currency: 'USD',
    costs: { P1: '12.50' },
  }).run();
  assert.equal(charged.domesticShippingCostUsd, 12.5);
  assert.equal((await fixture({ costs: {} }).run()).payment.isPayable, true);
  assert.equal(
    (await fixture({ hasDocument: false }).run()).domesticDeliveryComplete,
    false,
  );
});
test('existing paid orders retain the historical five-dollar basis and their saved totals', async () => {
  const value = await fixture({ status: 'approved', hasDocument: false }).run();
  assert.equal(value.domesticShippingCostUsd, 5);
  assert.equal(value.estimatedShippingCostUsd, 15);
  assert.equal(value.grandTotalUsd, 130);
  assert.equal(value.rates.cnyPerUsd, 7);
});
test('shipping reconciliation subtracts the original paid shipping once', async () => {
  const value = await fixture({
    status: 'pay-for-shipping',
    costs: { P1: '0' },
  }).run();
  assert.equal(value.estimatedShippingCostUsd, 15);
  assert.equal(value.actualTotalShippingCostUsd, 10);
  assert.equal(value.costDifferenceUsd, -5);
});
