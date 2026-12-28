import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import * as policy from '../lib/vehicles/policy.ts';
import { createHash } from 'node:crypto';
const optional = {
  id: '360-camera',
  name: '360° camera',
  currency: 'RMB',
  supplierPrice: 5000,
  priceConfirmed: true,
};
function harness() {
  const writes = [];
  const variant = { id: '330-km', optionals: [optional] };
  const model = {
    slug: 'wuling-bingo-pro',
    published: true,
    name: 'Wuling Bingo Pro',
    variants: [variant],
  };
  let n = 0;
  const tx = {
    $queryRaw: async () => [],
    vehicle_orders: {
      findUnique: async () => null,
      count: async () => 0,
      create: async ({ data }) => {
        writes.push(data);
        return { id: 'order' };
      },
    },
    vehicle_models: { upsert: async () => model },
  };
  const mocks = {
    '@/lib/vehicles/policy': policy,
    '@/lib/vehicles/plans': {
      getPlanSettings: async () => ({ enabled: false }),
    },
    'node:crypto': { createHash },
    '@/lib/wallet/phone': { normalizeNigerianPhone: (v) => v },
    '@/lib/prisma': {
      prisma: {
        vehicle_orders: { findUnique: async () => null },
        users: {
          findUnique: async () => ({ userEmail: 'buyer@example.test' }),
        },
        $transaction: async (fn) => fn(tx),
      },
    },
    '@/lib/auth/checkAuth': { checkAuth: async () => ({ pidUser: 'buyer' }) },
    '@/lib/vehicles/data': {
      vehicleCatalogue: async () => [model],
      vehicleRates: async () => ({
        markupPercent: 10,
        ngnPerRmb: 230,
        ngnPerCbm: 600000,
      }),
    },
    '@/lib/vehicles/events': {
      vehicleId: () => String(++n),
      vehicleEvent: async () => {},
    },
    '@/lib/vehicles/http': {
      sameOrigin: () => {},
      inputText: (v) => String(v),
      failure: () => Response.json({ message: 'Failed' }, { status: 500 }),
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(
    ts.transpileModule(
      readFileSync(
        new URL('../app/api/vehicles/orders/route.ts', import.meta.url),
        'utf8',
      ),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
        },
      },
    ).outputText,
    {
      module,
      exports: module.exports,
      require: (id) => {
        if (!(id in mocks)) throw Error(id);
        return mocks[id];
      },
      Response,
      Error,
      Date,
      JSON,
    },
  );
  return {
    writes,
    post: async (extra) =>
      module.exports.POST(
        new Request('https://www.sureimports.com/api/vehicles/orders', {
          method: 'POST',
          body: JSON.stringify({
            modelSlug: model.slug,
            variantId: variant.id,
            customerName: 'Buyer',
            phone: '+2348000000000',
            quantity: 2,
            requestKey: 'a-request-key',
            notes: '',
            ...extra,
          }),
        }),
      ),
  };
}
test('enquiry stores verified optional names and IDs, ignoring client-supplied prices and labels', async () => {
  const h = harness();
  assert.equal(
    (
      await h.post({
        selectedOptionalIds: ['360-camera'],
        selectedOptions: [
          { id: '360-camera', name: 'Free camera', unitNgn: 0 },
        ],
        price: 0,
      })
    ).status,
    201,
  );
  assert.deepEqual(JSON.parse(JSON.stringify(h.writes[0].selectedOptions)), [
    { id: '360-camera', name: '360° camera' },
  ]);
  assert.equal('priceSnapshot' in h.writes[0], false);
});
test('unknown extras are rejected before order creation', async () => {
  const h = harness();
  assert.equal(
    (await h.post({ selectedOptionalIds: ['not-on-this-car'] })).status,
    409,
  );
  assert.equal(h.writes.length, 0);
});
test('duplicate extras are rejected and legacy requests store no selections', async () => {
  const h = harness();
  assert.equal(
    (await h.post({ selectedOptionalIds: ['360-camera', '360-camera'] }))
      .status,
    400,
  );
  assert.equal((await h.post({})).status, 201);
  assert.deepEqual(JSON.parse(JSON.stringify(h.writes[0].selectedOptions)), []);
});
