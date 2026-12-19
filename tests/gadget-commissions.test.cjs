const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { Prisma } = require('@prisma/client');
const root = path.resolve(__dirname, '..');
function load(file, mocks = {}) {
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(root, file), 'utf8'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    },
  ).outputText;
  new Function('exports', 'require', 'console', code)(
    exports,
    (id) => {
      if (id in mocks) return mocks[id];
      if (id === 'server-only') return {};
      if (id === 'next/server') return { after: () => {} };
      if (id === '@/lib/affiliate/emailNotifications') return {};
      if (id === '@/lib/affiliate/reversalPolicy')
        return load('lib/affiliate/reversalPolicy.ts');
      return require(
        id.startsWith('.') ? path.resolve(root, path.dirname(file), id) : id,
      );
    },
    { log() {}, error() {} },
  );
  return exports;
}
const gadgets = load('lib/affiliate/gadgets.ts');
test('only phones, laptops, watches and tablets qualify, including multiple units', () => {
  const lines = [
    'phone',
    'laptop',
    'WATCH',
    ' Tablets ',
    'accessories',
    'tablet case',
    'headphones',
  ].map((productCategory) => ({
    productCategory,
    quantity: 2,
    unitMinor: 10000,
  }));
  assert.deepEqual(gadgets.gadgetCommissionBasis(lines), {
    quantity: 8,
    eligibleMinor: 80000,
  });
});
test('invalid eligible quantities/prices cannot inflate commission', () => {
  for (const quantity of [
    0,
    -1,
    1.5,
    Infinity,
    NaN,
    Number.MAX_SAFE_INTEGER + 1,
  ])
    assert.throws(() =>
      gadgets.gadgetCommissionBasis([
        { productCategory: 'phone', quantity, unitMinor: 10000 },
      ]),
    );
  assert.deepEqual(
    gadgets.gadgetCommissionBasis([
      { productCategory: 'accessories', quantity: 5, unitMinor: 10000 },
    ]),
    { quantity: 0, eligibleMinor: 0 },
  );
});
function fixture({
  rate = '10000',
  attributed = true,
  existing = null,
  basis = 'PER_ELIGIBLE_GADGET',
  currency = 'NGN',
} = {}) {
  const rows = [];
  const db = {
    affiliate_program_services: {
      findFirst: async () => ({
        id: 3,
        commissionType: 'FIXED',
        eligibleAmountBasis: basis,
        approvalMode: 'MANUAL',
        reviewPeriodDays: 14,
        currencyRates: rate
          ? [{ currency, fixedAmount: new Prisma.Decimal(rate) }]
          : [],
        eventRules: [],
        unitRates: [],
      }),
    },
    affiliate_conversions: {
      findFirst: async () => existing,
      create: async ({ data }) => {
        rows.push(data);
        return data;
      },
    },
    affiliate_referrals: {
      findUnique: async () =>
        attributed
          ? { id: 1, affiliateId: 1, affiliate: { id: 1, status: 'ACTIVE' } }
          : null,
      updateMany: async () => ({ count: 1 }),
    },
    $transaction: async (work) => Promise.all(work),
  };
  return {
    rows,
    service: load('lib/affiliate/commissions.ts', {
      '@/lib/prisma': { prisma: db },
    }),
  };
}
const input = {
  customerReference: 'SYNTHETIC_CUSTOMER',
  serviceKey: 'PHONES_AND_LAPTOPS',
  externalOrderReference: 'shop:SYNTHETIC_ORDER',
  externalPaymentReference: 'wallet:SYNTHETIC_PAYMENT',
  paymentCurrency: 'NGN',
  grossAmount: 1000000,
  eligibleAmount: 1000000,
  commissionBasisUnit: 'GADGET',
};
test('gadgets cannot earn USD even if a USD rate is configured', async () => {
  const f = fixture({ currency: 'USD', rate: '15' });
  const result = await f.service.recordAffiliateConversion({
    ...input,
    paymentCurrency: 'USD',
    commissionBasisQuantity: 2,
  });
  assert.equal(result.reason, 'UNSUPPORTED_CURRENCY');
  assert.equal(f.rows.length, 0);
});
test('other eligible services can still earn USD', async () => {
  const f = fixture({ currency: 'USD', rate: '5' });
  const result = await f.service.recordAffiliateConversion({
    ...input,
    serviceKey: 'SUPPLIER_REPORTS',
    paymentCurrency: 'USD',
    commissionBasisUnit: null,
  });
  assert.equal(result.recorded, true);
  assert.equal(f.rows[0].commissionCurrency, 'USD');
  assert.equal(Number(f.rows[0].commissionAmount), 5);
});
test('the old per-order configuration holds new gadget credits for retry during rollout', async () => {
  const f = fixture({ rate: '20000', basis: 'QUALIFYING_PAYMENT' });
  const result = await f.service.recordAffiliateConversion({
    ...input,
    commissionBasisQuantity: 3,
  });
  assert.equal(result.reason, 'RATE_NOT_CONFIGURED');
  assert.equal(f.rows.length, 0);
});
for (const [quantity, expected] of [
  [1, 10000],
  [2, 20000],
  [6, 60000],
])
  test(`${quantity} gadget(s) earn ₦${expected.toLocaleString()} with a saved quantity and rate`, async () => {
    const f = fixture();
    const r = await f.service.recordAffiliateConversion({
      ...input,
      commissionBasisQuantity: quantity,
    });
    assert.equal(r.recorded, true);
    assert.equal(Number(f.rows[0].commissionAmount), expected);
    assert.equal(Number(f.rows[0].commissionRate), 10000);
    assert.equal(Number(f.rows[0].commissionBasisQuantity), quantity);
    assert.equal(f.rows[0].commissionBasisUnit, 'GADGET');
    assert.equal(f.rows[0].status, 'PENDING');
    assert.equal(f.rows[0].releaseMode, 'MANUAL');
  });
test('existing earned commission is not recalculated at the new rate', async () => {
  const old = { pidConversion: 'EXISTING_20000', commissionAmount: 20000 };
  const f = fixture({ existing: old });
  const r = await f.service.recordAffiliateConversion({
    ...input,
    commissionBasisQuantity: 1,
  });
  assert.equal(r.duplicate, true);
  assert.equal(r.conversionId, old.pidConversion);
  assert.equal(f.rows.length, 0);
  assert.equal(old.commissionAmount, 20000);
});
test('missing, zero or fractional gadget quantities do not earn a fixed order commission', async () => {
  for (const quantity of [undefined, 0, -1, 1.5]) {
    const f = fixture();
    const r = await f.service.recordAffiliateConversion({
      ...input,
      commissionBasisQuantity: quantity,
    });
    assert.equal(r.recorded, false);
    assert.equal(r.reason, 'NO_ELIGIBLE_AMOUNT');
    assert.equal(f.rows.length, 0);
  }
});
test('missing rates and attribution are explicit outcomes without a credit', async () => {
  for (const [options, reason] of [
    [{ rate: null }, 'RATE_NOT_CONFIGURED'],
    [{ attributed: false }, 'NO_ATTRIBUTION'],
  ]) {
    const f = fixture(options);
    const r = await f.service.recordAffiliateConversion({
      ...input,
      commissionBasisQuantity: 1,
    });
    assert.equal(r.reason, reason);
    assert.equal(f.rows.length, 0);
  }
});
test('other fixed commission services keep their existing calculation', async () => {
  const f = fixture();
  await f.service.recordAffiliateConversion({
    ...input,
    serviceKey: 'SUPPLIER_REPORTS',
    commissionBasisUnit: null,
  });
  assert.equal(Number(f.rows[0].commissionAmount), 10000);
  assert.equal(f.rows[0].commissionBasisQuantity, null);
});

function installmentFixture(
  result = { recorded: true, duplicate: false, conversionId: 'PSS_CONVERSION' },
) {
  const row = {
    pidPayment: 'SYNTHETIC_PSS_PAYMENT',
    pidUser: 'SYNTHETIC_CUSTOMER',
    serviceName: 'PAY_SMALL_SMALL',
    serviceID: 'SYNTHETIC_PLAN',
    paymentStatus: 'PAID',
    affiliatePayStatus: 'GADGET_PENDING',
    paymentExt1: JSON.stringify({
      version: 1,
      category: 'tablet',
      quantity: 3,
    }),
    amount: 500000,
    currency: 'NGN',
    txRef: 'SYNTHETIC_WALLET_PAYMENT',
  };
  const calls = [];
  const db = {
    payments: {
      findUnique: async () => row,
      updateMany: async ({ data }) => {
        Object.assign(row, data);
        return { count: 1 };
      },
    },
  };
  const service = load('lib/affiliate/pay-small-small.ts', {
    '@/lib/prisma': { prisma: db },
    './gadgets': gadgets,
    './commissions': {
      AFFILIATE_SERVICE_KEYS: { PHONES_AND_LAPTOPS: 'PHONES_AND_LAPTOPS' },
      recordAffiliateConversion: async (input) => {
        calls.push(input);
        return result;
      },
    },
  });
  return { row, calls, service, result };
}
test('Pay Small Small uses the paid snapshot and retries without duplicating a recorded credit', async () => {
  const f = installmentFixture();
  await f.service.processPaySmallSmallAffiliate(f.row.pidPayment);
  await f.service.processPaySmallSmallAffiliate(f.row.pidPayment);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].commissionBasisQuantity, 3);
  assert.equal(
    f.calls[0].externalOrderReference,
    'pay-small-small:SYNTHETIC_PLAN',
  );
  assert.equal(f.row.affiliatePayStatus, 'GADGET_RECORDED');
});
test('Pay Small Small configuration failures retain the durable pending marker', async () => {
  const f = installmentFixture({
    recorded: false,
    reason: 'RATE_NOT_CONFIGURED',
  });
  await assert.rejects(
    f.service.processPaySmallSmallAffiliate(f.row.pidPayment),
  );
  assert.equal(f.row.affiliatePayStatus, 'GADGET_PENDING');
});
test('old installment payments and unpaid claims are not repriced or credited', async () => {
  for (const fields of [
    { affiliatePayStatus: 'pending' },
    { paymentStatus: 'PENDING' },
  ]) {
    const f = installmentFixture();
    Object.assign(f.row, fields);
    await f.service.processPaySmallSmallAffiliate(f.row.pidPayment);
    assert.equal(f.calls.length, 0);
  }
});

function claimFixture({ commissionFails = false, signedIn = true } = {}) {
  const { NextRequest, NextResponse } = require('next/server');
  const plan = {
    pidPaySmallSmall: 'SYNTHETIC_PLAN',
    pidUser: 'SYNTHETIC_CUSTOMER',
    pidProduct: 'SYNTHETIC_TABLET',
    status: 'SAVED',
    quantity: 3,
    amount: 300000,
  };
  const writes = { payments: [], sales: [], debits: 0 };
  const user = {
    pidUser: plan.pidUser,
    userEmail: 'synthetic@example.test',
    userFirstname: 'Synthetic',
    userLastname: 'Customer',
  };
  const product = {
    pidProduct: plan.pidProduct,
    productName: 'Synthetic tablet',
    productCategory: 'tablet',
    productPrice: 100000,
  };
  const db = {
    users: { findUnique: async () => user },
    store: { findUnique: async () => product },
    paysmallsmall: {
      findUnique: async () => ({ ...plan }),
      update: async ({ data }) => Object.assign(plan, data),
    },
    $queryRaw: async () => [],
    debits: { create: async ({ data }) => data },
    payments: {
      create: async ({ data }) => {
        writes.payments.push(data);
        return data;
      },
    },
    store_sales: {
      create: async ({ data }) => {
        writes.sales.push(data);
        return data;
      },
    },
    $transaction: async (fn) => fn(db),
  };
  const shopPolicy = load('lib/shop/policy.ts');
  const service = load('app/api/pay-from-wallet-pss/route.ts', {
    'next/server': { NextRequest, NextResponse },
    '@/lib/prisma': { prisma: db },
    '@/lib/auth/current-user': {
      currentUser: async () => (signedIn ? user : null),
    },
    '@/lib/shop/policy': shopPolicy,
    '@/lib/shop/auth': {
      shopOrigin: (request) => {
        if (request.headers.get('origin') !== new URL(request.url).origin)
          throw new shopPolicy.ShopError('Invalid origin', 403);
      },
    },
    '@/lib/affiliate/gadgets': gadgets,
    '@/lib/affiliate/pay-small-small': {
      processPaySmallSmallAffiliate: async () => {
        if (commissionFails) throw Error('Synthetic rate outage');
      },
    },
    '@/lib/walletReservations': { WalletFundsError: class extends Error {} },
    '@/app/api/paystack/get-customer/[email]/route': {
      GET: async () =>
        NextResponse.json({
          statusx: 'SUCCESS',
          customerDetails: {},
          transactionDetails: { totalAmount: 1000000 },
        }),
    },
    '@/lib/email/xMail3': { __esModule: true, default: async () => {} },
    '@/lib/helpers/randomGenerator': {
      __esModule: true,
      default: () => Math.random().toString(36).slice(2),
    },
    '@/lib/walletLedger': {
      recordWalletDebit: async () => {
        writes.debits++;
      },
    },
  });
  const request = (overrides = {}) =>
    new NextRequest('http://localhost:3015/api/pay-from-wallet-pss', {
      method: 'POST',
      headers: {
        origin: 'http://localhost:3015',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        pidUser: plan.pidUser,
        pidPaySmallSmall: plan.pidPaySmallSmall,
        pidProduct: plan.pidProduct,
        amount: '300000',
        ...overrides,
      }),
    });
  return { plan, product, writes, service, request };
}
test('a paid installment claim records the plan quantity and remains successful during a commission outage', async () => {
  const f = claimFixture({ commissionFails: true });
  const r = await f.service.POST(f.request());
  assert.equal((await r.json()).statusx, 'SUCCESS');
  assert.equal(f.writes.debits, 1);
  assert.equal(f.writes.sales[0].quantity, '3');
  assert.equal(f.writes.sales[0].unit_price, '100000.00');
  assert.equal(f.writes.payments[0].serviceID, f.plan.pidPaySmallSmall);
  assert.equal(f.writes.payments[0].affiliatePayStatus, 'GADGET_PENDING');
  assert.equal(JSON.parse(f.writes.payments[0].paymentExt1).quantity, 3);
  const second = await f.service.POST(f.request());
  assert.equal(second.status, 409);
  assert.equal(f.writes.debits, 1);
});
test('changed plan owner, device, amount and cancelled plans cannot produce a purchase or commission', async () => {
  for (const mutation of [
    (f) => (f.plan.pidUser = 'OTHER'),
    (f) => (f.plan.pidProduct = 'OTHER'),
    (f) => (f.plan.amount = 1),
    (f) => (f.plan.status = 'CANCELLED'),
  ]) {
    const f = claimFixture();
    const r = f.request();
    mutation(f);
    const response = await f.service.POST(r);
    assert.equal(response.status, 409);
    assert.equal(f.writes.payments.length, 0);
    assert.equal(f.writes.debits, 0);
  }
});
test('unverified legacy prices are held for review while saved server quotes retain their price', async () => {
  const f = claimFixture();
  f.product.productPrice = 120000;
  assert.equal((await f.service.POST(f.request())).status, 409);
  assert.equal(f.writes.debits, 0);
  f.plan.ext1 = JSON.stringify({
    version: 1,
    unitMinor: 10000000,
    totalMinor: 30000000,
    quantity: 3,
    category: 'tablet',
  });
  assert.equal((await f.service.POST(f.request())).status, 200);
  assert.equal(f.writes.debits, 1);
});
test('installment purchase requires a signed-in same-origin POST', async () => {
  const f = claimFixture({ signedIn: false });
  assert.equal((await f.service.POST(f.request())).status, 401);
  const a = claimFixture();
  const r = a.request();
  r.headers.set('origin', 'https://other.example');
  assert.equal((await a.service.POST(r)).status, 403);
  assert.equal(a.writes.debits, 0);
  assert.equal(a.service.GET, undefined);
});

function planFixture() {
  const { NextResponse } = require('next/server');
  const policy = load('lib/shop/policy.ts');
  const writes = [];
  const user = {
    pidUser: 'SYNTHETIC_CUSTOMER',
    userEmail: 'synthetic@example.test',
  };
  const product = {
    pidProduct: 'SYNTHETIC_TABLET',
    productName: 'Synthetic tablet',
    productCategory: 'tablet',
    productPrice: 100000,
    productVisibility: true,
    productStatus: 'available',
    productMOQ: 1,
  };
  const db = {
    users: { findFirst: async () => user },
    store: { findUnique: async () => product },
    paysmallsmall: {
      findFirst: async () => null,
      create: async ({ data }) => {
        writes.push(data);
        return data;
      },
    },
  };
  const service = load('app/api/crud/pay-small-small/add-product/route.ts', {
    'next/server': { NextResponse },
    '@/lib/db': { db },
    '@/lib/auth/current-user': { currentUser: async () => user },
    '@/lib/shop/policy': policy,
    '@/lib/shop/auth': {
      shopOrigin: (r) => {
        if (r.headers.get('origin') !== new URL(r.url).origin)
          throw new policy.ShopError('Invalid origin', 403);
      },
    },
    '@/lib/helpers/randomGenerator': {
      __esModule: true,
      default: () => 'SYNTHETIC_PLAN',
    },
  });
  const request = (overrides = {}) => {
    const form = new FormData();
    for (const [key, value] of Object.entries({
      pidUser: user.pidUser,
      userEmail: user.userEmail,
      pidProduct: product.pidProduct,
      phone: '08000000000',
      amount: '300000',
      quantity: '3',
      ...overrides,
    }))
      form.set(key, value);
    return new Request(
      'http://localhost:3015/api/crud/pay-small-small/add-product',
      {
        method: 'POST',
        headers: { origin: 'http://localhost:3015' },
        body: form,
      },
    );
  };
  return { writes, service, request };
}
test('new installment plans save a server-priced quantity and quote', async () => {
  const f = planFixture();
  assert.equal(
    (await (await f.service.POST(f.request())).json()).statusx,
    'SUCCESS',
  );
  assert.equal(f.writes[0].amount, 300000);
  assert.deepEqual(JSON.parse(f.writes[0].ext1), {
    version: 1,
    unitMinor: 10000000,
    totalMinor: 30000000,
    quantity: 3,
    category: 'tablet',
  });
});
test('a browser cannot create a cheap multi-gadget plan or save it for another customer', async () => {
  for (const overrides of [
    { amount: '1' },
    { quantity: '1.5' },
    { quantity: '999999' },
    { pidUser: 'OTHER' },
  ]) {
    const f = planFixture();
    const r = await f.service.POST(f.request(overrides));
    assert.equal((await r.json()).statusx, 'FAILED');
    assert.equal(f.writes.length, 0);
  }
});
