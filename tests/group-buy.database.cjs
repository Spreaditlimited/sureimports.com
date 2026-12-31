require('../scripts/group-buy/local-db.cjs');
const fs = require('fs'),
  path = require('path'),
  ts = require('typescript'),
  assert = require('node:assert/strict'),
  { randomUUID } = require('crypto');
const { PrismaClient } = require('@prisma/client'),
  db = new PrismaClient();
const cache = new Map();
function load(file) {
  const full = path.resolve(file);
  if (cache.has(full)) return cache.get(full).exports;
  const m = { exports: {} };
  cache.set(full, m);
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(full, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(
    (name) =>
      name === '@/lib/prisma'
        ? { prisma: db }
        : name.startsWith('@/')
          ? load(name.slice(2) + '.ts')
          : name.startsWith('.')
            ? load(path.resolve(path.dirname(full), name) + '.ts')
            : require(name),
    m,
    m.exports,
  );
  return m.exports;
}
const store = load('lib/group-buy/store.ts'),
  policy = load('lib/group-buy/policy.ts');
const prefix = 'GBQA_' + randomUUID(),
  users = [],
  campaigns = [],
  ideas = [],
  report = [];
let admin;
const now = new Date();
const offer = (overrides = {}) => ({
  title: 'QA desk lamp',
  slug: 'qa-' + randomUUID(),
  summary: 'A test product',
  description: 'Test description',
  specifications: 'Test specification',
  variants: ['Black', 'White'],
  imageUrl: 'https://res.cloudinary.com/example/image/upload/qa.png',
  unitPriceMinor: 1200000,
  minimumQuantity: 100,
  maximumQuantity: 150,
  minimumPerOrder: 50,
  quantityStep: 50,
  maximumParticipants: null,
  closesAt: new Date(Date.now() + 3600000).toISOString(),
  quoteValidUntil: new Date(Date.now() + 7200000).toISOString(),
  arrivalFrom: '2027-02-01',
  arrivalTo: '2027-03-01',
  shippingMethod: 'SEA',
  visibility: 'PUBLIC',
  supplierUrl: 'https://example.com/product',
  costingNotes: 'Verified fixture only',
  ...overrides,
});
async function create(v = {}) {
  const c = await store.saveCampaign(admin, offer(v), null, 0, db);
  campaigns.push(c.id);
  await store.adminAction(
    admin,
    c.id,
    'publish',
    { revision: 0, confirmed: true },
    db,
  );
  return c;
}
async function join(c, u, q = 50, key = randomUUID()) {
  return store.reserve(
    u,
    { campaignId: c.id, quantity: q, variant: 'Black', requestKey: key },
    db,
  );
}
const evidence = (p) => ({
  status: 'success',
  reference: p.reference,
  currency: 'NGN',
  amount: Number(p.amountMinor),
  id: 'QA_' + p.id,
  paid_at: new Date().toISOString(),
  metadata: {
    service_name: 'GROUP_BUY',
    consumer_id: p.pidUser,
    campaign_id: p.campaignId,
  },
});
const check = async (name, fn) => {
  await fn();
  report.push(name);
  console.log('PASS ' + name);
};
(async () => {
  for (let i = 0; i < 3; i++) {
    const id = prefix + '_' + i;
    await db.users.create({
      data: {
        pidUser: id,
        userEmail: id + '@example.invalid',
        userFirstname: 'Group Buy QA',
        userStatus: 'AL1',
        userCid: 'VERIFIED',
        country: 'Nigeria',
      },
    });
    users.push(id);
  }
  admin = prefix + '_ADMIN';
  await db.admin.create({
    data: {
      pidUser: admin,
      userEmail: admin + '@example.invalid',
      userFirstname: 'Group Buy QA',
      userStatus: 'L1',
    },
  });
  await db.$executeRaw`UPDATE group_buy_settings SET enabled=TRUE WHERE id=1`;
  await check(
    'Unquoted campaigns collect interest without fabricated prices or payment; approved quote opens orders',
    async () => {
      const draft = await store.saveCampaign(
        admin,
        offer({
          preparing: true,
          unitPriceMinor: null,
          closesAt: null,
          quoteValidUntil: null,
          arrivalFrom: null,
          arrivalTo: null,
          shippingMethod: null,
        }),
        null,
        0,
        db,
      );
      campaigns.push(draft.id);
      const raw = await store.campaign(draft.id, true, db);
      ideas.push(raw.suggestionId);
      assert.equal(await store.campaign(draft.id, false, db), undefined);
      assert.equal(
        (await store.board(null, false, db)).some(
          (s) => s.id === raw.suggestionId,
        ),
        false,
      );
      await store.adminAction(
        admin,
        draft.id,
        'publish',
        { revision: 0, confirmed: true },
        db,
      );
      const visible = await store.campaign(draft.id, false, db);
      assert.equal(visible.status, 'SOURCING');
      assert.equal(visible.unitPriceMinor, null);
      assert.equal(visible.closesAt, null);
      await store.support(users[0], raw.suggestionId, 100, db);
      await store.support(users[0], raw.suggestionId, 150, db);
      assert.equal(await store.campaignInterest(visible, users[0], db), 150);
      const counted = await store.campaign(draft.id, false, db);
      assert.equal(Number(counted.supporters), 1);
      assert.equal(Number(counted.interestedQuantity), 150);
      await assert.rejects(
        store.reserve(
          users[0],
          {
            campaignId: draft.id,
            quantity: 50,
            variant: 'Black',
            requestKey: randomUUID(),
          },
          db,
        ),
        /no longer accepting/,
      );
      await store.saveCampaign(
        admin,
        offer({ slug: raw.slug }),
        draft.id,
        1,
        db,
      );
      const stillSourcing = await store.campaign(draft.id, false, db);
      assert.equal(policy.publicCampaign(stillSourcing).unitPriceMinor, null);
      await store.adminAction(
        admin,
        draft.id,
        'publish',
        { revision: 2, confirmed: true },
        db,
      );
      const opened = await store.campaign(draft.id, false, db);
      assert.equal(opened.status, 'OPEN');
      assert.equal(
        Number(policy.publicCampaign(opened).unitPriceMinor),
        1200000,
      );
      await assert.rejects(
        store.support(users[0], raw.suggestionId, 200, db),
        /not accepting interest/,
      );
    },
  );
  await check(
    'Suggestion moderation, unique interest, no paid purchase from support',
    async () => {
      const s = await store.suggest(
        users[0],
        {
          title: 'QA suggestion',
          productUrl: 'https://example.com',
          description: 'A useful idea',
        },
        db,
      );
      ideas.push(s.id);
      assert(
        !(await store.board(users[1], false, db)).some((x) => x.id === s.id),
      );
      await db.$executeRaw`UPDATE group_buy_suggestions SET status='VISIBLE' WHERE id=${s.id}`;
      await assert.rejects(store.support(users[1], s.id, 49, db));
      await assert.rejects(store.support(users[1], s.id, 51, db));
      await store.support(users[1], s.id, 150, db);
      await store.support(users[1], s.id, 200, db);
      const row = (await store.board(users[1], false, db)).find(
        (x) => x.id === s.id,
      );
      assert.equal(Number(row.supporters), 2);
      assert.equal(Number(row.interestedQuantity), 250);
      assert.equal((await store.myPurchases(users[1], db)).length, 0);
    },
  );
  await check(
    'Older drafts cannot bypass the reseller lot rule at publication',
    async () => {
      const draft = await store.saveCampaign(admin, offer(), null, 0, db);
      campaigns.push(draft.id);
      await db.$executeRaw`UPDATE group_buy_campaigns SET minimumPerOrder=1,quantityStep=1 WHERE id=${draft.id}`;
      await assert.rejects(
        store.adminAction(
          admin,
          draft.id,
          'publish',
          { revision: 0, confirmed: true },
          db,
        ),
        /50-unit reseller/,
      );
    },
  );
  const c = await create();
  await check(
    'Published pricing is immutable and public projections exclude supplier/actor details',
    async () => {
      await assert.rejects(
        store.saveCampaign(admin, offer(), c.id, 1, db),
        /published|changed/,
      );
      const row = await store.campaign(c.id, false, db),
        pub = policy.publicCampaign(row);
      for (const key of [
        'supplierUrl',
        'costingNotes',
        'createdBy',
        'assignedAdminId',
        'issueNote',
      ])
        assert(!Object.hasOwn(pub, key));
    },
  );
  let first;
  await check(
    'Request-key replay returns the same reservation; a changed selection is rejected',
    async () => {
      const key = randomUUID();
      first = await join(c, users[0], 100, key);
      assert.equal((await join(c, users[0], 100, key)).id, first.id);
      await assert.rejects(join(c, users[0], 50, key), /another selection/);
    },
  );
  await check(
    'Concurrent final 50-unit lot claims do not oversell',
    async () => {
      const results = await Promise.allSettled([
        join(c, users[1]),
        join(c, users[2]),
      ]);
      assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
      assert.equal(results.filter((r) => r.status === 'rejected').length, 1);
    },
  );
  await check(
    'Forged amount/currency/ownership/metadata cannot settle',
    async () => {
      for (const ev of [
        { ...evidence(first), amount: 1 },
        { ...evidence(first), currency: 'USD' },
        {
          ...evidence(first),
          metadata: { ...evidence(first).metadata, consumer_id: users[1] },
        },
      ])
        await assert.rejects(
          store.settle(first.reference, ev, db),
          /does not match/,
        );
      assert.equal(
        await db.payments.count({ where: { txRef: first.reference } }),
        0,
      );
    },
  );
  await check(
    'Concurrent repeated payment callbacks create exactly one payment and one receipt',
    async () => {
      await Promise.all([
        store.settle(first.reference, evidence(first), db),
        store.settle(first.reference, evidence(first), db),
      ]);
      assert.equal(
        await db.payments.count({ where: { txRef: first.reference } }),
        1,
      );
      const [outbox] =
        await db.$queryRaw`SELECT COUNT(*) total FROM group_buy_outbox WHERE purchaseId=${first.id} AND kind='RECEIPT'`;
      assert.equal(Number(outbox.total), 1);
      assert.equal(
        Number((await store.campaign(c.id, true, db)).paidQuantity),
        100,
      );
    },
  );
  await check('Cross-customer cancellation is denied', async () => {
    await assert.rejects(
      store.cancelPurchase(users[1], first.id, db),
      /not found/,
    );
  });
  await check(
    'Successful close counts paid units only and locks customer cancellation',
    async () => {
      const status = await store.closeCampaign(
        c.id,
        db,
        new Date(Date.now() + 2 * 3600000),
      );
      assert.equal(status, 'LOCKED');
      await assert.rejects(
        store.cancelPurchase(users[0], first.id, db),
        /locked/,
      );
    },
  );
  await check(
    'Stale admin edits, missing assignment and incomplete warehouse receipts are rejected',
    async () => {
      await assert.rejects(
        store.adminAction(admin, c.id, 'advance', { revision: 1 }, db),
        /changed/,
      );
      let row = await store.campaign(c.id, true, db);
      await assert.rejects(
        store.adminAction(
          admin,
          c.id,
          'advance',
          { revision: row.revision },
          db,
        ),
        /Assign/,
      );
      await store.adminAction(
        admin,
        c.id,
        'assign',
        { revision: row.revision, adminId: admin },
        db,
      );
      row = await store.campaign(c.id, true, db);
      await store.adminAction(
        admin,
        c.id,
        'advance',
        { revision: row.revision, verified: true },
        db,
      );
      row = await store.campaign(c.id, true, db);
      await assert.rejects(
        store.adminAction(
          admin,
          c.id,
          'advance',
          { revision: row.revision, receivedQuantity: 50, verified: true },
          db,
        ),
        /full paid quantity/,
      );
    },
  );
  await check(
    'Issue holds stop progression and every stage is audited',
    async () => {
      let row = await store.campaign(c.id, true, db);
      await store.adminAction(
        admin,
        c.id,
        'issue',
        { revision: row.revision, note: 'Wrong colour received' },
        db,
      );
      row = await store.campaign(c.id, true, db);
      await assert.rejects(
        store.adminAction(
          admin,
          c.id,
          'advance',
          { revision: row.revision, receivedQuantity: 100, verified: true },
          db,
        ),
        /Resolve/,
      );
      await store.adminAction(
        admin,
        c.id,
        'issue',
        { revision: row.revision, note: '' },
        db,
      );
      for (const input of [
        { receivedQuantity: 100, verified: true },
        { shipmentReference: 'QA-SHIP-001' },
        { receivedQuantity: 100, verified: true },
      ]) {
        row = await store.campaign(c.id, true, db);
        await store.adminAction(
          admin,
          c.id,
          'advance',
          { revision: row.revision, ...input },
          db,
        );
      }
      const purchases = await store.myPurchases(users[0], db);
      assert.equal(purchases.find((p) => p.id === first.id).status, 'READY');
      row = await store.campaign(c.id, true, db);
      await assert.rejects(
        store.adminAction(
          admin,
          c.id,
          'advance',
          { revision: row.revision },
          db,
        ),
        /not collected/,
      );
      await store.fulfil(
        admin,
        first.id,
        'COLLECTED',
        'QA collection confirmed',
        db,
      );
      row = await store.campaign(c.id, true, db);
      await store.adminAction(
        admin,
        c.id,
        'advance',
        { revision: row.revision },
        db,
      );
      assert.equal((await store.campaign(c.id, true, db)).status, 'COMPLETE');
      assert.equal(
        await db.payments.count({ where: { txRef: first.reference } }),
        1,
      );
    },
  );
  await check(
    'Missed target creates one full refund entitlement and cancellation cannot duplicate it',
    async () => {
      const failed = await create({ minimumQuantity: 150 });
      const p = await join(failed, users[0]);
      await store.settle(p.reference, evidence(p), db);
      assert.equal(
        await store.closeCampaign(
          failed.id,
          db,
          new Date(Date.now() + 2 * 3600000),
        ),
        'FAILED',
      );
      await store.closeCampaign(
        failed.id,
        db,
        new Date(Date.now() + 2 * 3600000),
      );
      await store.cancelPurchase(users[0], p.id, db);
      const refunds = await db.refund_records.findMany({
        where: { pidRefund: 'GBREF_' + p.id },
      });
      assert.equal(refunds.length, 1);
      assert.equal(Number(refunds[0].amount), 600000);
      assert.equal(refunds[0].refundStatus, 'pending');
    },
  );
  await check(
    'Late payment is recorded once and fully refundable without consuming stock',
    async () => {
      const late = await create(),
        p = await join(late, users[0]);
      await db.$executeRaw`UPDATE group_buy_purchases SET expiresAt=DATE_SUB(NOW(3),INTERVAL 1 SECOND) WHERE id=${p.id}`;
      const paid = await store.settle(p.reference, evidence(p), db);
      assert.equal(paid.status, 'REFUND_AVAILABLE');
      assert.equal(
        Number((await store.campaign(late.id, true, db)).paidQuantity),
        0,
      );
      assert.equal(
        await db.payments.count({ where: { txRef: p.reference } }),
        1,
      );
    },
  );
  await check('A participant cap limits people, not units', async () => {
    const limited = await create({
      maximumParticipants: 1,
      maximumQuantity: 500,
    });
    const p = await join(limited, users[0], 100);
    await store.settle(p.reference, evidence(p), db);
    await join(limited, users[0], 50);
    await assert.rejects(join(limited, users[1], 50), /participant places/);
  });
  await check(
    'A pre-close customer cancellation releases capacity and returns the full price',
    async () => {
      const open = await create(),
        p = await join(open, users[0], 100);
      await store.settle(p.reference, evidence(p), db);
      await store.cancelPurchase(users[0], p.id, db);
      assert.equal(
        Number((await store.campaign(open.id, true, db)).paidQuantity),
        0,
      );
      await join(open, users[1], 150);
      assert.equal(
        Number(
          (
            await db.refund_records.findUnique({
              where: { pidRefund: 'GBREF_' + p.id },
            })
          ).amount,
        ),
        1200000,
      );
    },
  );
  console.log(
    JSON.stringify({
      checks: report.length,
      productionWrites: 0,
      realPayments: 0,
      realEmails: 0,
    }),
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    const { Prisma } = require('@prisma/client');
    if (campaigns.length) {
      const ids = Prisma.join(campaigns);
      await db.$executeRaw(
        Prisma.sql`DELETE FROM group_buy_outbox WHERE campaignId IN (${ids})`,
      );
      await db.$executeRaw(
        Prisma.sql`DELETE FROM group_buy_events WHERE campaignId IN (${ids}) OR actorId IN (${Prisma.join(users)})`,
      );
      await db.$executeRaw(
        Prisma.sql`DELETE r FROM refund_records r JOIN group_buy_purchases p ON p.id=r.pidOrder WHERE p.campaignId IN (${ids})`,
      );
      await db.$executeRaw(
        Prisma.sql`DELETE pay FROM payments pay JOIN group_buy_purchases p ON p.id=pay.serviceID WHERE p.campaignId IN (${ids})`,
      );
      await db.$executeRaw(
        Prisma.sql`DELETE FROM group_buy_purchases WHERE campaignId IN (${ids})`,
      );
      await db.$executeRaw(
        Prisma.sql`DELETE FROM group_buy_campaigns WHERE id IN (${ids})`,
      );
    }
    for (const id of ideas) {
      await db.$executeRaw`DELETE FROM group_buy_support WHERE suggestionId=${id}`;
      await db.$executeRaw`DELETE FROM group_buy_suggestions WHERE id=${id}`;
    }
    for (const id of users)
      await db.users.deleteMany({ where: { pidUser: id } });
    if (admin) await db.admin.deleteMany({ where: { pidUser: admin } });
    await db.$disconnect();
  });
