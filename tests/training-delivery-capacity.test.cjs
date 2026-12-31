const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function worker(registrations) {
  const exports = {};
  const modules = {
    'node:crypto': require('node:crypto'),
    '@/lib/prisma': {},
    '@/lib/brevo-transport.mjs': { isBrevoRelayConfigured: () => false },
    './invitations': { invitationsEnabled: async () => false },
    './email': { trainingEmail: (row) => ({ to: row.email }) },
    './store': {
      programme: async () => {},
      findRegistration: async (id) => registrations.get(id),
    },
  };
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync('lib/training/delivery.ts', 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    {
      exports,
      Date,
      Buffer,
      console,
      process: { env: { NODE_ENV: 'development' } },
      require: (id) => {
        if (!(id in modules)) throw Error(id);
        return modules[id];
      },
    },
  );
  return exports.deliverTrainingEmails;
}
function database(count) {
  const records = new Map(
    Array.from({ length: count }, (_, n) => [
      String(n),
      { status: 'PENDING', lease: null },
    ]),
  );
  const registrations = new Map(
    Array.from(records, ([id]) => [
      id,
      {
        id,
        pidUser: id,
        email: id + '@example.invalid',
        status: 'REGISTERED',
        sessionStatus: 'OPEN',
        remindersStoppedAt: null,
      },
    ]),
  );
  const run = worker(registrations);
  const db = {
    marketing_contacts: { findUnique: async () => null },
    users: { findUnique: async () => ({ userStatus: 'AL1' }) },
    $queryRaw: async (_sql, limit) =>
      Array.from(records)
        .filter(([, row]) => row.status === 'PENDING')
        .slice(0, limit)
        .map(([id]) => ({ id, registrationId: id, kind: 'ONE_HOUR' })),
    $executeRaw: async (strings, ...values) => {
      const sql = strings.join('?');
      if (sql.includes("SET status='SENDING'")) {
        const [lease, id] = values,
          row = records.get(id);
        if (row.status !== 'PENDING') return 0;
        row.status = 'SENDING';
        row.lease = lease;
        return 1;
      }
      if (sql.includes("SET status='SENT'")) {
        const [, id, lease] = values,
          row = records.get(id);
        if (row.status !== 'SENDING' || row.lease !== lease) return 0;
        row.status = 'SENT';
        return 1;
      }
      if (sql.includes('SET status=IF')) {
        const [, state, , id] = values;
        records.get(id).status = state;
        return 1;
      }
      return 0;
    },
    $transaction: async (fn) => fn(db),
  };
  return { db, run, records };
}
test('one run handles 200 due reminders with at most five concurrent sends', async () => {
  const { db, run, records } = database(220);
  let active = 0,
    peak = 0,
    sent = 0;
  const result = await run(db, {
    send: async () => {
      active++;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setImmediate(resolve));
      active--;
      sent++;
      return 'fixture';
    },
  });
  assert.equal(result.sent, 200);
  assert.equal(sent, 200);
  assert.equal(peak, 5);
  assert.equal(
    Array.from(records.values()).filter((r) => r.status === 'PENDING').length,
    20,
  );
});
test('overlapping cron runs retain one claim/send per notice', async () => {
  const { db, run } = database(200),
    sent = [];
  const send = async (_mail, key) => {
    sent.push(key);
    await new Promise((r) => setImmediate(r));
    return 'fixture';
  };
  await Promise.all([run(db, { send }), run(db, { send })]);
  assert.equal(sent.length, 200);
  assert.equal(new Set(sent).size, 200);
});
test('uncertain provider responses are held for review rather than retried', async () => {
  const { db, run, records } = database(7);
  await run(db, {
    send: async () => {
      throw Error('Acknowledgement lost');
    },
  });
  assert(Array.from(records.values()).every((r) => r.status === 'REVIEW'));
});
test('a local preview never sends unless a recording sender is injected', async () => {
  const { db, run } = database(5);
  const result = await run(db);
  assert.equal(result.disabled, true);
  assert.equal(result.sent, 0);
});
