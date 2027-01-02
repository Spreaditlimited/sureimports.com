require('../../scripts/group-buy/local-db.cjs');
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  ts = require('typescript'),
  { randomUUID } = require('node:crypto'),
  { PrismaClient, Prisma } = require('@prisma/client');
const db = new PrismaClient(),
  cache = new Map(),
  refs = [],
  ids = [];
let orderRef;
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const out = {};
  cache.set(file, out);
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(out, (id) => {
    if (
      file.endsWith('handlers.ts') &&
      ['./images', './settings', './store'].includes(id)
    )
      return {};
    if (id.startsWith('.'))
      return load(path.resolve(path.dirname(file), id + '.ts'));
    return require(id);
  });
  return out;
}
const { warehouseHandlers } = load('lib/warehouse/handlers.ts'),
  { emptyWarehouseDocument } = load('lib/warehouse/policy.ts');
const warehouse = {
  id: 'LOCAL_WAREHOUSE_PREVIEW',
  kind: 'WAREHOUSE',
  scopes: ['SHIPPING_ONLY', 'PROCUREMENT'],
};
async function list(actor, q = '') {
  const r = await warehouseHandlers(db, async () => actor).list(
    new Request(
      'http://localhost/api/warehouse' +
        (q ? '?q=' + encodeURIComponent(q) : ''),
    ),
  );
  return { status: r.status, body: await r.json() };
}
(async () => {
  const stamp = Date.now(),
    pidUser = 'GROUP_BUY_PREVIEW_USER';
  for (let i = 0; i < 102; i++) {
    refs.push('LOCAL-SEARCH-' + stamp + '-' + i);
    ids.push(randomUUID());
  }
  await db.shipping_only.createMany({
    data: refs.map((ref, i) => ({
      pidShippingOnly: ref,
      pidUser,
      shippingName: 'Search fixture ' + stamp + ' ' + i,
      status: 'request-received',
    })),
  });
  const tracking = 'SF-SEARCH-' + stamp;
  const rows = ids.map((id, i) => {
    const doc = emptyWarehouseDocument();
    doc.supplierParcels =
      i === 0
        ? [
            {
              id: 'parcel',
              supplier: 'Supplier',
              courier: 'SF',
              tracking,
              items: [],
            },
          ]
        : [];
    return Prisma.sql`(${id},'SHIPPING_ONLY',${refs[i]},${pidUser},${JSON.stringify(doc)},${new Date(i === 0 ? '2000-01-01T00:00:00Z' : Date.now())})`;
  });
  await db.$executeRaw`INSERT INTO warehouse_workspaces(id,originKind,originId,pidUser,data,updatedAt) VALUES ${Prisma.join(rows)}`;
  const initial = await list(warehouse);
  assert.equal(initial.status, 200);
  assert.ok(!initial.body.records.some((r) => r.id === ids[0]));
  const found = await list(warehouse, 'sf search ' + stamp);
  assert.equal(found.status, 200, JSON.stringify(found.body));
  assert.equal(found.body.records.length, 1);
  assert.equal(found.body.records[0].id, ids[0]);
  assert.deepEqual(found.body.records[0].supplierTracking, [tracking]);
  assert.ok(!('data' in found.body.records[0]));
  assert.equal(
    (await list({ ...warehouse, scopes: ['PROCUREMENT'] }, tracking)).body
      .records.length,
    0,
  );
  assert.equal(
    (await list({ id: 'OTHER_CUSTOMER', kind: 'CUSTOMER' }, tracking)).body
      .records.length,
    0,
  );
  const own = await list({ id: pidUser, kind: 'CUSTOMER' }, refs[0]);
  assert.equal(own.body.records[0].id, ids[0]);
  assert.equal(own.body.records[0].supplierTracking, undefined);
  assert.equal((await list(warehouse, "' OR 1=1 --")).body.records.length, 0);
  assert.equal((await list(warehouse, '%')).body.records.length, 0);
  assert.equal((await list(warehouse, 'x'.repeat(161))).status, 400);
  // Cancelled/expired requests retain their audit history but leave the warehouse list.
  for (const xStatus of [null, 'AUTO_EXPIRED_14_DAYS']) {
    await db.shipping_only.update({
      where: { pidShippingOnly: refs[0] },
      data: { status: 'request-cancelled', xStatus },
    });
    assert.equal((await list(warehouse, tracking)).body.records.length, 0);
    assert.equal(
      (await list({ id: pidUser, kind: 'CUSTOMER' }, refs[0])).body.records
        .length,
      0,
    );
    assert.equal(
      (
        await db.$queryRaw`SELECT id FROM warehouse_workspaces WHERE id=${ids[0]}`
      ).length,
      1,
      'The warehouse audit record must remain intact',
    );
  }
  // A genuinely removed origin must not leave a blank, orphaned warehouse card.
  await db.shipping_only.delete({ where: { pidShippingOnly: refs[0] } });
  assert.equal((await list(warehouse, tracking)).body.records.length, 0);
  assert.ok(
    (await list(warehouse, refs[1])).body.records.some((r) => r.id === ids[1]),
  );
  // Procurement tracking is searchable before warehouse receipt photos exist.
  orderRef = 'LOCAL-PROC-SEARCH-' + stamp;
  const procId = randomUUID();
  ids.push(procId);
  await db.orders.create({
    data: {
      pidOrder: orderRef,
      pidUser,
      orderName: 'Procurement search fixture',
      status: 'approved',
    },
  });
  await db.$executeRaw`INSERT INTO procurement_operations(pidOrder,data) VALUES(${orderRef},${JSON.stringify({ shipments: [{ tracking: 'PROC-' + tracking }] })})`;
  await db.$executeRaw`INSERT INTO warehouse_workspaces(id,originKind,originId,pidUser,data) VALUES(${procId},'PROCUREMENT',${orderRef},${pidUser},${JSON.stringify(emptyWarehouseDocument())})`;
  const proc = await list(
    { ...warehouse, scopes: ['PROCUREMENT'] },
    'proc sf search ' + stamp,
  );
  assert.equal(proc.status, 200, JSON.stringify(proc.body));
  assert.equal(proc.body.records.length, 1);
  assert.equal(proc.body.records[0].id, procId);
  assert.deepEqual(proc.body.records[0].supplierTracking, ['PROC-' + tracking]);
  assert.equal(
    (
      await list(
        { ...warehouse, scopes: ['SHIPPING_ONLY'] },
        'PROC-' + tracking,
      )
    ).body.records.length,
    0,
  );
  console.log(
    'PASS: supplier tracking finds older records before the 100-result limit; case/space/hyphen normalization; procurement dispatch tracking; owner and service scopes; literal wildcard/injection handling; no internal document disclosure. Isolated database only.',
  );
})()
  .finally(async () => {
    for (const id of ids)
      await db.$executeRaw`DELETE FROM warehouse_workspaces WHERE id=${id}`;
    if (orderRef) {
      await db.$executeRaw`DELETE FROM procurement_operations WHERE pidOrder=${orderRef}`;
      await db.orders.deleteMany({ where: { pidOrder: orderRef } });
    }
    await db.shipping_only.deleteMany({
      where: { pidShippingOnly: { in: refs } },
    });
    await db.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
