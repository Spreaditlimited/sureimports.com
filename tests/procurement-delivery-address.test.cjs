const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

function loadRoute(db) {
  const source = fs.readFileSync('app/api/procurement/delivery/route.ts', 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  const deps = {
    'next/server': { NextResponse: { json: Response.json.bind(Response) } },
    '@/lib/refunds/request-auth': { sameOriginMutation: () => true },
    '@/lib/prisma': { prisma: db },
    '@/lib/procurement/assistance': { requireProcurementUser: async () => ({ pidUser: 'USER' }) },
    '@/lib/procurement/deliveryAddress': {
      resolveProcurementDeliveryAddress: (stored, country) => stored?.trim()
        ? { address: stored.trim(), usesDefaultPickup: false }
        : country === 'Nigeria'
          ? { address: 'Sure Imports Lagos office (pickup): 5 Olutosin Ajayi Street, Ajao Estate, Lagos, Nigeria', usesDefaultPickup: true }
          : { address: '', usesDefaultPickup: false },
    },
    '@/lib/procurement/shippingPricing': {
      resolveNewProcurementShippingPricing: async () => {
        throw new Error('A paid shipping balance must not reprice the order.');
      },
    },
  };
  new Function('require', 'module', 'exports', code)(
    (id) => deps[id] || require(id), loadedModule, loadedModule.exports,
  );
  return loadedModule.exports;
}

function request(body) {
  return new Request('https://www.sureimports.com/api/procurement/delivery', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const base = {
  pidOrder: 'DR1794157595321',
  shippingAddress: 'Recipient, Street 1, Lagos, Nigeria',
  updatedAt: '2026-12-07T10:43:26.690Z',
};

test('default pickup applies only to Nigeria and never overwrites a customer address', () => {
  const source = fs.readFileSync('lib/procurement/deliveryAddress.ts', 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  new Function('require', 'module', 'exports', code)(
    (id) => id === '@/lib/intelligence/companyContacts'
      ? { defaultCompanyContactSettings: { lagosAddress: '5 Olutosin Ajayi Street, Ajao Estate, Lagos, Nigeria' } }
      : require(id),
    loadedModule, loadedModule.exports,
  );
  const resolve = loadedModule.exports.resolveProcurementDeliveryAddress;
  assert.equal(resolve(null, 'Nigeria').usesDefaultPickup, true);
  assert.equal(resolve(null, 'United Kingdom').address, '');
  assert.deepEqual(resolve('Customer, Abuja, Nigeria', 'Nigeria'), {
    address: 'Customer, Abuja, Nigeria', usesDefaultPickup: false,
  });
});

test('order details show Lagos office pickup when a Nigeria order has no address', async () => {
  const route = loadRoute({
    orders: { findFirst: async () => ({ pidOrder: base.pidOrder, shippingAddress: null, destinationCountry: 'NG' }) },
    country: { findUnique: async () => ({ countryName: 'Nigeria', shippingPlans: [] }) },
  });
  const response = await route.GET({
    nextUrl: new URL(`https://www.sureimports.com/api/procurement/delivery?pidOrder=${base.pidOrder}`),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.usesDefaultPickup, true);
  assert.match(body.shippingAddress, /Sure Imports Lagos office/);
});

test('a shipping-balance order accepts an address only and keeps its paid quote locked', async () => {
  let update;
  const route = loadRoute({ orders: {
    findFirst: async () => ({ pidOrder: base.pidOrder, status: 'pay-for-shipping' }),
    updateMany: async (payload) => { update = payload; return { count: 1 }; },
  } });
  const response = await route.PATCH(request({
    ...base,
    orderName: 'Attempted rename',
    orderCategory: 'Raw Batteries',
    shippingPlan: 'DIFFERENT_PLAN',
  }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).statusx, 'SUCCESS');
  assert.deepEqual(Object.keys(update.data).sort(), [
    'assistanceRevision', 'shippingAddress', 'updatedAt',
  ]);
  assert.equal(update.where.status, 'pay-for-shipping');
  assert.equal(update.data.shippingAddress, base.shippingAddress);
});

test('address-only changes require a complete address and a matching revision', async () => {
  let writes = 0;
  const route = loadRoute({ orders: {
    findFirst: async () => ({ pidOrder: base.pidOrder, status: 'pay-for-shipping' }),
    updateMany: async () => { writes++; return { count: 0 }; },
  } });
  assert.equal((await route.PATCH(request({ ...base, shippingAddress: 'Lagos' }))).status, 400);
  assert.equal((await route.PATCH(request(base))).status, 409);
  assert.equal(writes, 1);
});
