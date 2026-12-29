const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

function setup(status, usesDefaultPickup, affiliateFails = false) {
  const writes = { debits: [], ledger: [], payments: [], orders: [], affiliates: [] };
  const due = status === 'saved' ? 90000 : 1491.43;
  const lifecycle = {
    order: {
      status,
      shippingAddress: usesDefaultPickup ? null : 'Customer, Lagos, Nigeria',
      orderTotalCost: '60',
      orderWeight: '1',
      orderShippingCost: '18.92',
    },
    deliveryAddress: usesDefaultPickup
      ? 'Sure Imports Lagos office (pickup): 5 Olutosin Ajayi Street, Ajao Estate, Lagos, Nigeria'
      : 'Customer, Lagos, Nigeria',
    usesDefaultPickup,
    payment: { currency: 'NGN', due, isPayable: true, minimumOrderNgn: 50000, nextStatus: status === 'saved' ? 'pending' : 'in-transit' },
    deviceShipping: { unclassified: 0 },
    snapshot: { orderTotalCost: '60', orderWeight: '1', orderShippingCost: '18.92', vat: '0', serviceCharge: '15', exchangeRate1: '1500', exchangeRate2: '7', exchangeRate3: '210' },
    productsTotalUsd: 50,
    rates: { ngnPerUsd: 1500 },
  };
  const tx = {
    $queryRaw:async()=>[],
    debits: { create: async ({ data }) => { writes.debits.push(data); return data; } },
    payments: { create: async ({ data }) => { writes.payments.push(data); return data; } },
    orders: { findUnique:async()=>lifecycle.order, updateMany: async (input) => { writes.orders.push(input); return { count: 1 }; } },
  };
  const db = {
    users: { findUnique: async () => ({ userEmail: 'customer@example.test', userFirstname: 'Ada', userLastname: 'Test' }) },
    $transaction: async (fn) => fn(tx),
  };
  const deps = {
    '@/lib/procurement/trainingReward': { reservedTrainingOrder:async()=>null, consumeTrainingReward:async()=>{} },
    'next/server': { NextResponse: { json: Response.json.bind(Response) } },
    '@/lib/walletReservations': { WalletFundsError: class WalletFundsError extends Error {} },
    '@/app/api/paystack/get-customer/[email]/route': { GET: async () => Response.json({ statusx: 'WALLET_READY', transactionDetails: { totalAmount: 100000 } }) },
    '@/lib/prisma': { prisma: db },
    '@/lib/helpers/randomGenerator': { default: () => 'TESTREF1234' },
    '@/lib/walletLedger': { recordWalletDebit: async (_tx, _user, debit) => { writes.ledger.push(debit); } },
    '@/lib/procurement/orderLifecycle': { getProcurementOrderLifecycle: async () => lifecycle },
    '@/lib/procurement/minimumOrder': { procurementMinimumOrderMessage: () => 'Minimum order amount.' },
    '@/lib/affiliate/commissions': {
      AFFILIATE_SERVICE_KEYS: { BUY_FROM_CHINESE_WEBSITES: 'PROCUREMENT' },
      recordAffiliateConversion: async (conversion) => {
        if (affiliateFails) throw new Error('Affiliate service unavailable');
        writes.affiliates.push(conversion);
      },
    },
  };
  const source = fs.readFileSync('app/api/pay-from-wallet/procurement/route.ts', 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  new Function('require', 'module', 'exports', code)(
    (id) => deps[id] || require(id), loadedModule, loadedModule.exports,
  );
  return { POST: loadedModule.exports.POST, writes, due };
}

function paymentRequest(amount) {
  return new Request('https://www.sureimports.com/api/pay-from-wallet/procurement', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pidUser: 'USER', pidOrder: 'ORDER', amount }),
  });
}

test('main procurement order debits wallet and advances to pending', async () => {
  const { POST, writes, due } = setup('saved', false);
  const response = await POST(paymentRequest(due));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).nextStatus, 'pending');
  assert.equal(writes.ledger[0].amount, due);
  assert.equal(writes.payments[0].amount, due);
  assert.equal(writes.orders[0].data.status, 'pending');
  assert.equal(writes.orders[0].data.orderTotalCost, '60');
  assert.equal(writes.affiliates.length, 1);
});

test('Nigeria shipping balance debits wallet, records office pickup and keeps original order totals', async () => {
  const { POST, writes, due } = setup('pay-for-shipping', true);
  const response = await POST(paymentRequest(due));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).nextStatus, 'in-transit');
  assert.equal(writes.ledger[0].amount, due);
  assert.equal(writes.payments[0].amount, due);
  assert.equal(writes.orders[0].data.status, 'in-transit');
  assert.match(writes.orders[0].data.shippingAddress, /Sure Imports Lagos office/);
  assert.equal(writes.orders[0].data.orderTotalCost, undefined);
  assert.equal(writes.affiliates.length, 0);
});

test('a committed main-order wallet payment still reports success when affiliate recording fails', async () => {
  const { POST, writes, due } = setup('saved', false, true);
  const originalError = console.error;
  console.error = () => {};
  try {
    const response = await POST(paymentRequest(due));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).statusx, 'SUCCESS');
    assert.equal(writes.ledger.length, 1);
    assert.equal(writes.orders[0].data.status, 'pending');
  } finally {
    console.error = originalError;
  }
});
