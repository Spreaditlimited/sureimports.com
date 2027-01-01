require('../../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict'),
  { randomUUID } = require('node:crypto'),
  { PrismaClient } = require('@prisma/client');
const load = require('./retention-loader.cjs'),
  { expireUnusedShippingRequests } = load('lib/shipping/retention.ts');
const db = new PrismaClient(),
  ownerId = 'LOCAL-RETENTION-' + Date.now(),
  refs = [],
  workspaces = [],
  invoiceIds = [],
  paymentIds = [];
const now = new Date('2027-01-01T12:00:00Z'),
  old = new Date('2026-12-01T00:00:00Z');
const empty = { version: 1, receipts: [], dispatches: [], requests: [] };
async function request(label, options = {}) {
  const reference = ownerId + '-' + label;
  refs.push(reference);
  await db.shipping_only.create({
    data: {
      pidShippingOnly: reference,
      pidUser: ownerId,
      status: 'request-received',
      shippingName: 'Synthetic retention ' + label,
      createdAt: old,
      ...options,
    },
  });
  return reference;
}
async function workspace(reference, doc = empty) {
  const id = randomUUID();
  workspaces.push(id);
  await db.$executeRaw`INSERT INTO warehouse_workspaces(id,originKind,originId,pidUser,data) VALUES(${id},'SHIPPING_ONLY',${reference},${ownerId},${typeof doc === 'string' ? doc : JSON.stringify(doc)})`;
  return id;
}
(async () => {
  await db.users.create({
    data: {
      pidUser: ownerId,
      userEmail: ownerId.toLowerCase() + '@example.invalid',
      userFirstname: 'Retention test',
    },
  });
  const noWorkspace = await request('empty-legacy', {
    createdAt: new Date('2026-12-02T00:00:00Z'),
  });
  const eligible = await request('empty-workspace', {
    createdAt: new Date('2026-12-03T00:00:00Z'),
  });
  await workspace(eligible);
  const recent = await request('recent', {
    createdAt: new Date('2026-12-31T12:00:00Z'),
  });
  const tracked = await request('supplier-tracking', {
    trackingNumber: 'LOCAL-SUPPLIER-TRACKING',
  });
  const protectedRefs = [recent, tracked];
  // Many older operational rows before eligible rows exercise filtering before LIMIT.
  for (const key of ['supplierParcels', 'receipts', 'dispatches', 'requests']) {
    const ref = await request(key);
    protectedRefs.push(ref);
    await workspace(ref, { ...empty, [key]: [{ id: 'existing-activity' }] });
  }
  const malformed = await request('malformed');
  protectedRefs.push(malformed);
  await workspace(malformed, 'not json');
  const invoiced = await request('invoice');
  protectedRefs.push(invoiced);
  const invoiceId = 'LOCAL-RETENTION-INV-' + Date.now();
  invoiceIds.push(invoiceId);
  await db.$executeRaw`INSERT INTO invoices(pidInvoice,invoiceNumber,pidUser,currency,subtotal,grandTotal,amountPaid,balanceDue,status,linkedRequestId,createdAt,updatedAt) VALUES(${invoiceId},${invoiceId},${ownerId},'NGN',100,100,0,100,'DRAFT',${'shipping-only:' + invoiced},NOW(3),NOW(3))`;
  const paid = await request('payment');
  protectedRefs.push(paid);
  const paymentId = 'LOCAL-RETENTION-PAY-' + Date.now();
  paymentIds.push(paymentId);
  await db.payments.create({
    data: {
      pidPayment: paymentId,
      pidUser: ownerId,
      payerName: 'Synthetic test',
      txID: paymentId,
      txRef: paymentId,
      amount: 100,
      serviceID: paid,
      paymentStatus: 'PAID',
    },
  });
  const partner = await request('partner', { ext2: 'PARTNER_API' });
  protectedRefs.push(partner);
  const preview = await expireUnusedShippingRequests(db, {
    now,
    ownerId,
    dryRun: true,
  });
  assert.equal(preview.failed, 0);
  assert.equal(preview.expired, 2);
  assert.equal(
    (
      await db.shipping_only.findUnique({
        where: { pidShippingOnly: noWorkspace },
      })
    ).status,
    'request-received',
  );
  const reports = await Promise.all([
    expireUnusedShippingRequests(db, { now, ownerId, limit: 1 }),
    expireUnusedShippingRequests(db, { now, ownerId, limit: 1 }),
  ]);
  assert.equal(
    reports.reduce((sum, r) => sum + r.failed, 0),
    0,
  );
  await expireUnusedShippingRequests(db, { now, ownerId, limit: 1 });
  for (const reference of [noWorkspace, eligible]) {
    const row = await db.shipping_only.findUnique({
      where: { pidShippingOnly: reference },
    });
    assert.equal(row.status, 'request-cancelled');
    assert.equal(row.xStatus, 'AUTO_EXPIRED_14_DAYS');
    const [audit] =
      await db.$queryRaw`SELECT COUNT(*) count FROM warehouse_events e JOIN warehouse_workspaces w ON w.id=e.workspaceId WHERE w.originKind='SHIPPING_ONLY' AND w.originId=${reference} AND e.action='expire_unused_request' AND e.actorKind='SYSTEM'`;
    assert.equal(
      Number(audit.count),
      1,
      'One expiry audit event even with concurrent workers',
    );
  }
  for (const reference of protectedRefs)
    assert.equal(
      (
        await db.shipping_only.findUnique({
          where: { pidShippingOnly: reference },
        })
      ).status,
      'request-received',
      reference,
    );
  assert.equal(
    (await expireUnusedShippingRequests(db, { now, ownerId })).expired,
    0,
  );
  assert.equal(
    await db.payments.count({ where: { pidPayment: paymentId } }),
    1,
  );
  console.log(
    'PASS: full 14-day eligibility, dry run, locked concurrent cleanup, legacy requests, no starvation, operational and financial protection, audit history and idempotency. Isolated synthetic records only.',
  );
})()
  .finally(async () => {
    await db.payments.deleteMany({ where: { pidPayment: { in: paymentIds } } });
    for (const invoiceId of invoiceIds)
      await db.$executeRaw`DELETE FROM invoices WHERE pidInvoice=${invoiceId}`;
    const rows =
      await db.$queryRaw`SELECT id FROM warehouse_workspaces WHERE originKind='SHIPPING_ONLY' AND pidUser=${ownerId}`;
    for (const row of rows) {
      await db.$executeRaw`DELETE FROM warehouse_notifications WHERE workspaceId=${row.id}`;
      await db.$executeRaw`DELETE FROM warehouse_events WHERE workspaceId=${row.id}`;
      await db.$executeRaw`DELETE FROM warehouse_workspaces WHERE id=${row.id}`;
    }
    await db.shipping_only.deleteMany({ where: { pidUser: ownerId } });
    await db.users.deleteMany({ where: { pidUser: ownerId } });
    await db.$disconnect();
  })
  .catch((error) => {
    console.error(error.stack);
    process.exitCode = 1;
  });
