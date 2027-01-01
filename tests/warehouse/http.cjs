require('../../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict'),
  { PrismaClient } = require('@prisma/client'),
  fs = require('node:fs');
const db = new PrismaClient();
const base = 'http://localhost:3035';
async function login(email, password) {
  const r = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { origin: base, 'content-type': 'application/json' },
    body: JSON.stringify({
      userEmail: email,
      userPassword: password,
      captchaToken: 'LOCAL-QA',
    }),
  });
  const b = await r.json();
  assert.equal(r.status, 200, b.message);
  return r.headers.get('set-cookie').split(';')[0];
}
async function request(cookie, path, body) {
  const r = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { cookie, origin: base, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json() };
}
(async () => {
  const owner = await login(
    'group-buy-admin@example.invalid',
    'Local-group-buy-preview-2027!',
  );
  const warehouse = await login(
      'warehouse-preview@example.invalid',
      'Preview-Only-2026!',
    ),
    reviewer = await login(
      'reviewer-preview@example.invalid',
      'Preview-Only-2026!',
    ),
    buyer = await login('buyer-preview@example.invalid', 'Preview-Only-2026!');
  const denied = await fetch(base + '/api/warehouse');
  assert.equal(denied.status, 401);
  assert.equal((await request(buyer, '/api/warehouse')).status, 403);
  const assigned = await request(owner, '/api/crud/admin/permissions', {
    pidUser: 'LOCAL_WAREHOUSE_PREVIEW',
    serviceKeys: ['procurement_warehouse', 'warehouse'],
  });
  assert.equal(assigned.status, 200, JSON.stringify(assigned.body));
  const allowed = await request(warehouse, '/api/warehouse');
  assert.equal(allowed.status, 200, JSON.stringify(allowed.body));
  assert.equal(allowed.body.role, 'WAREHOUSE');
  const reviewerAllowed = await request(reviewer, '/api/warehouse');
  assert.equal(
    reviewerAllowed.status,
    200,
    JSON.stringify(reviewerAllowed.body),
  );
  assert.equal(reviewerAllowed.body.role, 'REVIEWER');
  const revoked = await request(owner, '/api/crud/admin/permissions', {
    pidUser: 'LOCAL_WAREHOUSE_PREVIEW',
    serviceKeys: ['procurement_warehouse'],
  });
  assert.equal(revoked.status, 200, JSON.stringify(revoked.body));
  assert.equal(
    (await request(warehouse, '/api/warehouse')).status,
    403,
    'Revocation must take effect on the existing session',
  );
  const restored = await request(owner, '/api/crud/admin/permissions', {
    pidUser: 'LOCAL_WAREHOUSE_PREVIEW',
    serviceKeys: ['procurement_warehouse', 'warehouse'],
  });
  assert.equal(restored.status, 200);
  const settings = await request(warehouse, '/api/warehouse/fees');
  assert.equal(settings.status, 200);
  assert.equal(settings.body.consolidationRmb, null);
  const forbiddenSave = await request(warehouse, '/api/warehouse/fees', {
    ...settings.body,
    consolidationRmb: '2',
  });
  assert.equal(forbiddenSave.status, 403);
  const xsite = await fetch(base + '/api/warehouse', {
    method: 'POST',
    headers: {
      cookie: warehouse,
      origin: 'https://unrelated.example',
      'content-type': 'application/json',
    },
    body: '{}',
  });
  assert.equal(xsite.status, 403);
  const list = await request(warehouse, '/api/warehouse');
  const id = list.body.records[0].id;
  const row = await request(warehouse, '/api/warehouse/' + id);
  assert.equal(row.status, 200);
  assert(
    !JSON.stringify(row.body).includes('@example.invalid'),
    'Warehouse order payload must not contain customer emails',
  );
  fs.writeFileSync(
    '.local/warehouse-review/http-results.json',
    JSON.stringify(
      {
        localOnly: true,
        checks: [
          'anonymous denial',
          'buyer denial',
          'Manage Admin assignment and save',
          'reviewer and warehouse roles',
          'same-session revocation',
          'assignment restored',
          'unset RMB fees',
          'fee edit authority',
          'cross-site denial',
          'customer contacts excluded',
        ],
      },
      null,
      2,
    ),
  );
  console.log(
    'PASS: real local HTTP login, permission assignment/save/revocation, buyer isolation, role authority and cross-site protection.',
  );
})()
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
