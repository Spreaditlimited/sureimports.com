const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  ts = require('typescript');
function load(file, imports = {}) {
  const result = {};
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(result, (id) => {
    if (id in imports) return imports[id];
    if (id.startsWith('.'))
      return load(path.resolve(path.dirname(file), id + '.ts'), imports);
    throw Error('Unexpected import ' + id);
  });
  return result;
}
const costs = load('lib/procurement/customerShippingCosts.ts');
function document() {
  return {
    warehouseVerified: { by: 'warehouse', at: '2027-01-02T13:00:00Z' },
    shippingFinalization: { mode: 'STANDARD', extraRmb: '7.00' },
    currentVersion: 1,
    source: [{ id: 'P1', name: 'Cables' }],
    budgets: [
      {
        version: 1,
        approvedAt: '2027-01-02',
        totalRmb: '10000',
        buyerFeeRmb: '500',
        submittedBy: 'buyer',
        draft: {
          domestic: [
            {
              supplier: 'Supplier delivery',
              productIds: ['P1'],
              amount: '14',
              currency: 'CNY',
            },
          ],
        },
      },
    ],
    measurements: {
      extraCharges: [
        {
          id: 'PACK',
          reason: 'Customer-requested protective crate',
          amountRmb: '7.00',
        },
      ],
    },
  };
}
function fixture({
  data = document(),
  device = false,
  sea = false,
  status = 'pay-for-shipping',
} = {}) {
  const order = {
    pidOrder: 'TEST_ORDER',
    pidUser: 'OWNER',
    status,
    orderType: 'RETAIL',
    destinationCountry: 'NG',
    shippingPlan: 'AIR',
    currencyType: 'CNY',
    exchangeRate1: '1500',
    exchangeRate2: '7',
    exchangeRate3: '230',
    orderWeight: device ? '0' : sea ? '0.1' : '5',
    shippingCost1: '14',
    orderShippingCost: '30',
    orderTotalCost: '150',
    serviceCharge: '10',
    vat: '0',
    shippingPricingVersion: 2,
    shippingRateSnapshot: sea ? 600000 : 10,
    shippingMeasurementUnit: sea ? 'CBM' : 'KG',
    shippingRateCurrency: sea ? 'NGN' : 'USD',
    productPricingVersion: 2,
    shippingAddress: 'Lagos office',
  };
  let operationReads = 0;
  const db = {
    orders: {
      findFirst: async ({ where }) =>
        where.pidUser && where.pidUser !== 'OWNER' ? null : order,
    },
    products: {
      findMany: async () => [
        {
          productQuantity: 1,
          productPrice: 700,
          productCategory: device ? 'PHONE' : 'OTHER',
        },
      ],
    },
    country: { findUnique: async () => ({ countryName: 'Nigeria' }) },
    shippingplan: {
      findUnique: async () => ({
        shippingPlanName: 'NORMAL_SHIPPING',
        shippingPlanRate: 10,
        shippingPlanUnit: 'KG',
      }),
    },
    exchange_rate: {
      findUnique: async () => ({
        exNairaToDollar: 1500,
        exYuanToDollar: 7,
        exNairaToYuan: 230,
        service_charge: 10,
        vat: 0,
      }),
    },
    $queryRaw: async (strings) =>
      strings.join('').includes('procurement_operations')
        ? (operationReads++, data ? [{ data: JSON.stringify(data) }] : [])
        : [{ procurementVatForeign: '0', exGbpPerUsd: '0.8' }],
  };
  const imports = {
    '@/lib/prisma': { prisma: db },
    './domesticDeliveryStore': { readDomesticDelivery: async () => null },
    './domesticDelivery': load('lib/procurement/domesticDelivery.ts'),
    './deliveryAddress': {
      resolveProcurementDeliveryAddress: (address) => ({
        address,
        usesDefaultPickup: false,
      }),
    },
    './feePolicy': { purchasingFeePercent: () => 10 },
    '@/lib/procurement/trainingReward': {
      procurementTrainingReward: async () => null,
    },
    './deviceShippingSettings': { getDeviceShippingSettings: async () => null },
    './deviceShipping': {
      orderDeviceRates: () => null,
      deviceShippingBreakdown: () => ({
        enabled: device,
        otherLines: device ? 0 : 1,
        totalNgn: device ? 30000 : 0,
        measurement: 1,
        unclassified: 0,
      }),
    },
  };
  return {
    lifecycle: load('lib/procurement/orderLifecycle.ts', imports)
      .getProcurementOrderLifecycle,
    reads: () => operationReads,
  };
}
test('customer projection includes delivery reasons and product names without buyer commission or funding', () => {
  const value = costs.customerShippingCosts(document());
  assert.equal(value.deliveries[0].products[0], 'Cables');
  assert.equal(value.extras[0].reason, 'Customer-requested protective crate');
  const serialized = JSON.stringify(value);
  for (const key of ['buyerFeeRmb', 'totalRmb', 'submittedBy'])
    assert.ok(!serialized.includes(key));
});
test('shipping extras enter the payable balance once, using the paid order exchange snapshot', async () => {
  const f = fixture();
  const value = await f.lifecycle('TEST_ORDER', 'OWNER');
  assert.equal(value.actualDomesticShippingCostUsd, 2);
  assert.equal(value.actualAdditionalShippingCostUsd, 1);
  assert.equal(value.actualTotalShippingCostUsd, 53);
  assert.equal(value.costDifferenceUsd, 23);
  assert.equal(value.payment.due, 34500);
  assert.equal(f.reads(), 1);
});
test('fixed device shipping stays fixed and is not multiplied by warehouse weight', async () => {
  const value = await fixture({ device: true }).lifecycle(
    'TEST_ORDER',
    'OWNER',
  );
  assert.equal(value.actualInternationalShippingCostUsd, 20);
  assert.equal(value.actualTotalShippingCostUsd, 23);
});
test('historical orders and separate warehouse plans do not receive duplicate new charges', async () => {
  for (const data of [
    null,
    {
      ...document(),
      shippingFinalization: { mode: 'WAREHOUSE', extraRmb: '999.00' },
    },
  ]) {
    const value = await fixture({ data }).lifecycle('TEST_ORDER', 'OWNER');
    assert.equal(value.confirmedShippingCosts, null);
    assert.equal(value.actualTotalShippingCostUsd, 52);
  }
});
test('unfinalised stages do not expose actual cost details or add a database read', async () => {
  const f = fixture({ status: 'approved' });
  const value = await f.lifecycle('TEST_ORDER', 'OWNER');
  assert.equal(value.confirmedShippingCosts, null);
  assert.equal(f.reads(), 0);
});
test('the lifecycle refuses an order owned by a different signed-in customer', async () => {
  await assert.rejects(
    fixture().lifecycle('TEST_ORDER', 'ANOTHER_USER'),
    /Order not found/,
  );
});

test('Nigeria sea actuals use CBM and the snapshotted naira rate', async () => {
  const value = await fixture({sea:true}).lifecycle('TEST_ORDER','OWNER');
  assert.equal(value.shippingUnit,'CBM');
  assert.equal(value.actualInternationalShippingCostUsd,40);
  assert.equal(value.actualTotalShippingCostUsd,43);
  assert.equal(value.payment.due,19500);
});
