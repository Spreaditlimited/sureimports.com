import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './helpers/wallet-activation-fixture.mjs';

const owner = { pidUser: 'owner', userEmail: 'owner@example.test' };

function fixture(entries = [], legacy = [], provider = []) {
  const state = {
    entries: entries.map((row) => ({ walletId: 'wallet-owner', ...row })),
    reads: 0,
    writes: 0,
    transactions: 0,
    calls: [],
    walletExists: true,
  };
  let queue = Promise.resolve();
  const tx = {
    wallet: {
      async findUnique({ where }) {
        state.reads++;
        assert.equal(where.pidUser, owner.pidUser);
        return state.walletExists ? { id: 'wallet-owner' } : null;
      },
      async upsert() {
        state.writes++;
        state.walletExists = true;
        return { id: 'wallet-owner', currency: 'NGN' };
      },
      async update() {
        state.writes++;
        return { id: 'wallet-owner' };
      },
    },
    transaction: {
      async findMany({ where }) {
        state.reads++;
        return state.entries.filter(
          (row) => row.walletId === where.walletId && row.categoryId !== null,
        );
      },
      async findFirst({ where }) {
        state.reads++;
        return state.entries.find((row) =>
          Object.entries(where).every(([key, value]) => row[key] === value),
        );
      },
      async create({ data }) {
        state.writes++;
        const row = { id: `entry-${state.entries.length}`, ...data };
        state.entries.push(row);
        return row;
      },
    },
    debits: {
      async findMany() {
        state.reads++;
        return legacy;
      },
    },
    async $queryRaw() {
      state.reads++;
      return [{ id: 'wallet-owner' }];
    },
  };
  const db = {
    ...tx,
    $transaction(fn) {
      state.transactions++;
      const result = queue.then(() => fn(tx));
      queue = result.catch(() => {});
      return result;
    },
  };
  const ledger = load(
    'lib/walletLedger.ts',
    { '@/lib/prisma': { prisma: db } },
    {
      process: { env: { PAYSTACK_SECRET_KEY: 'fixture-key-not-sent' } },
      fetch: async (url) => {
        state.calls.push(url);
        if (url.includes('/customer/'))
          return Response.json({
            data: {
              id: 1,
              dedicated_accounts: [
                {
                  bank: { name: 'Test Bank' },
                  account_name: 'Fixture',
                  account_number: '0000000000',
                  currency: 'NGN',
                },
              ],
            },
          });
        if (url.includes('/transaction?'))
          return Response.json({ data: provider });
        throw new Error('Unexpected provider request');
      },
    },
  );
  return { state, db, ledger };
}

test('1,000 previously recorded legacy debits need three reads and no write transactions', async () => {
  const legacy = Array.from({ length: 1000 }, (_, i) => ({
    pidDebit: `legacy-${i}`,
    paymentStatus: 'DEBITED',
    amount: 10,
    currency: 'NGN',
  }));
  const entries = legacy.map((row) => ({
    categoryId: `DEBIT:${row.pidDebit}`,
    type: 'DEBIT',
    amount: row.amount,
  }));
  const { state, db, ledger } = fixture(entries, legacy);
  await ledger.syncLegacyWalletDebits(db, owner);
  assert.equal(state.reads, 3);
  assert.equal(state.transactions, 0);
  assert.equal(state.writes, 0);
  assert.equal(state.entries.length, 1000);
});

test('new legacy debits and refund credits still use the locked writer exactly once', async () => {
  const legacy = [
    { pidDebit: 'old', paymentStatus: 'DEBITED', amount: 10 },
    { pidDebit: 'new', paymentStatus: 'DEBITED', amount: 20 },
    { pidDebit: 'refund', paymentStatus: 'REFUND_CREDIT', amount: 30 },
  ];
  const { state, db, ledger } = fixture(
    [{ categoryId: 'DEBIT:old', type: 'DEBIT', amount: 10 }],
    legacy,
  );
  await ledger.syncLegacyWalletDebits(db, owner);
  assert.equal(state.transactions, 2);
  assert.deepEqual(
    state.entries.map((row) => [row.categoryId, row.type, row.amount]),
    [
      ['DEBIT:old', 'DEBIT', 10],
      ['DEBIT:new', 'DEBIT', 20],
      ['REFUND:refund', 'CREDIT', 30],
    ],
  );
  await ledger.syncLegacyWalletDebits(db, owner);
  assert.equal(state.transactions, 2);
});

test('Paystack is checked fresh while 1,000 known credits cause no ledger writes', async () => {
  const credits = Array.from({ length: 1000 }, (_, i) => ({
    id: i + 1,
    channel: 'dedicated_nuban',
    status: 'success',
    amount: 10000,
  }));
  const { state, ledger } = fixture(
    credits.map((row) => ({
      categoryId: `PAYSTACK:${row.id}`,
      type: 'CREDIT',
      amount: 100,
    })),
    [],
    credits,
  );
  const result = await ledger.syncPaystackDedicatedNubanCredits(owner);
  assert.equal(result.statusx, 'WALLET_READY');
  assert.equal(result.paystackTransactions.length, 1000);
  assert.equal(state.calls.length, 2);
  assert.equal(state.reads, 2);
  assert.equal(state.transactions, 0);
  assert.equal(state.writes, 0);
});

test('another wallet or a different transaction type cannot suppress a new funding credit', async () => {
  const { state, ledger } = fixture(
    [
      { walletId: 'someone-else', categoryId: 'PAYSTACK:42', type: 'CREDIT' },
      { categoryId: 'PAYSTACK:42', type: 'DEBIT' },
    ],
    [],
    [{ id: 42, channel: 'dedicated_nuban', status: 'success', amount: 12345 }],
  );
  await ledger.syncPaystackDedicatedNubanCredits(owner);
  const credits = state.entries.filter(
    (row) => row.walletId === 'wallet-owner' && row.type === 'CREDIT',
  );
  assert.equal(credits.length, 1);
  assert.equal(credits[0].amount, 123.45);
});

test('overlapping reconciliations preserve idempotency for a newly discovered credit', async () => {
  const { state, ledger } = fixture(
    [],
    [],
    [{ id: 42, channel: 'dedicated_nuban', status: 'success', amount: 12345 }],
  );
  await Promise.all([
    ledger.syncPaystackDedicatedNubanCredits(owner),
    ledger.syncPaystackDedicatedNubanCredits(owner),
  ]);
  assert.equal(state.entries.length, 1);
  assert.equal(state.entries[0].categoryId, 'PAYSTACK:42');
});

test('first-time reconciliation still creates a missing wallet and records its credit', async () => {
  const { state, ledger } = fixture([], [], [{ id: 42, channel: 'dedicated_nuban', status: 'success', amount: 12345 }]);
  state.walletExists = false;
  await ledger.syncPaystackDedicatedNubanCredits(owner);
  assert.equal(state.walletExists, true);
  assert.equal(state.entries.length, 1);
  assert.equal(state.entries[0].amount, 123.45);
});
