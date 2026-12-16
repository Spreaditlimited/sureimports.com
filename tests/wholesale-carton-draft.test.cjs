const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function setup() {
  const data = new Map();
  const sessionStorage = {
    getItem: key => data.get(key) || null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync('lib/shop/wholesale/cartonDraft.ts', 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(code, { exports, window: { sessionStorage }, Date, JSON, Number, Array });
  return { api: exports, sessionStorage };
}

const carton = {
  name: 'Ada Obi', email: 'ada@example.test', whatsappNumber: '08030000000',
  requestKey: '123e4567-e89b-42d3-a456-426614174000',
  rows: [{ offerId: 'LT-05', color: 'Black', quantity: 12 },
    { offerId: 'LT-10', color: 'Blue', quantity: 8 }],
};

test('carton and contact details survive a same-tab sign-in round trip', () => {
  const { api } = setup();
  assert.equal(api.saveWholesaleCartonDraft(carton), true);
  assert.equal(JSON.stringify(api.readWholesaleCartonDraft()), JSON.stringify(carton));
  api.clearWholesaleCartonDraft();
  assert.equal(api.readWholesaleCartonDraft(), null);
});

test('expired or malformed drafts are rejected', () => {
  const { api, sessionStorage } = setup();
  sessionStorage.setItem(api.WHOLESALE_CARTON_DRAFT_KEY, JSON.stringify({ ...carton, version: 1, expiresAt: 1 }));
  assert.equal(api.readWholesaleCartonDraft(), null);
  sessionStorage.setItem(api.WHOLESALE_CARTON_DRAFT_KEY, JSON.stringify({ ...carton, version: 1,
    expiresAt: Date.now() + 10000, rows: [{ offerId: 'LT-05', color: 'Black', quantity: 21 }] }));
  assert.equal(api.readWholesaleCartonDraft(), null);
});

test('blocked session storage fails without losing the current in-memory form', () => {
  const { api, sessionStorage } = setup();
  sessionStorage.setItem = () => { throw new Error('Blocked'); };
  assert.equal(api.saveWholesaleCartonDraft(carton), false);
});
