const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file, dependencies = {}) {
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
  )(result, (id) => dependencies[id] || require(id));
  return result;
}
const policy = load('lib/warehouse/policy.ts');
const { saveWarehouseFees } = load('lib/warehouse/settings.ts', {
  './policy': policy,
});
const owner = { id: 'LOCAL_SUPER_ADMIN', kind: 'REVIEWER', superadmin: true };
const input = { revision: 0, consolidationRmb: '12.3456', checkingRmb: '0' };
function database(revision = 0n) {
  const writes = [];
  return {
    writes,
    $transaction: async (fn) =>
      fn({
        $queryRaw: async () => [
          { revision, consolidationRmb: null, checkingRmb: null },
        ],
        $executeRaw: async (sql, ...values) => {
          writes.push({ sql: sql.join('?'), values });
          return 1;
        },
      }),
  };
}
test('Super Admin saves fees and a JSON-safe audit when MySQL returns an unsigned revision as BigInt', async () => {
  const db = database();
  assert.deepEqual(await saveWarehouseFees(db, owner, input), { revision: 1 });
  assert.equal(db.writes.length, 2);
  assert.deepEqual(db.writes[0].values.slice(0, 2), ['12.3456', '0']);
  const audit = JSON.parse(db.writes[1].values.at(-1));
  assert.deepEqual(audit.before, {
    revision: 0,
    consolidationRmb: null,
    checkingRmb: null,
  });
  assert.deepEqual(audit.after, input);
  assert(
    !db.writes[0].sql.includes('forwardingRmb'),
    'Global settings must never update forwarding costs',
  );
});
test('stale fee settings and non-Super Admins cannot write fees or audit events', async () => {
  const stale = database(1n);
  await assert.rejects(
    saveWarehouseFees(stale, owner, input),
    /Settings changed/,
  );
  assert.equal(stale.writes.length, 0);
  const denied = database();
  await assert.rejects(
    saveWarehouseFees(denied, { ...owner, superadmin: false }, input),
    /Super Admin/,
  );
  assert.equal(denied.writes.length, 0);
});
