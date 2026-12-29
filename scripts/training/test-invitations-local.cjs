// Integration tests against the isolated local preview, never a remote database.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  crypto = require('node:crypto'),
  ts = require('typescript');
require('@next/env').loadEnvConfig(process.cwd(), true);
const { PrismaClient } = require('@prisma/client');
const url = new URL(process.env.DATABASE_URL);
assert(
  ['127.0.0.1', 'localhost'].includes(url.hostname) &&
    url.port === '13317' &&
    url.pathname === '/sureimports_cms_preview',
  'Only the isolated local preview is permitted',
);
const db = new PrismaClient();
const cache = new Map();
function load(file) {
  const full = path.resolve(file);
  if (cache.has(full)) return cache.get(full).exports;
  const m = { exports: {} };
  cache.set(full, m);
  const source = ts.transpileModule(fs.readFileSync(full, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  new Function('require', 'module', 'exports', source)(
    (name) => {
      if (name === '@/lib/prisma') return { prisma: db };
      if (name === 'next/cache')
        return { revalidatePath() {}, unstable_cache: (fn) => fn };
      if (name === '@/lib/brevo-transport.mjs')
        return {
          isBrevoRelayConfigured: () => false,
          brevoFetch: () => {
            throw Error('Real email is forbidden in tests');
          },
        };
      if (name.startsWith('@/'))
        return load(name.slice(2) + (path.extname(name) ? '' : '.ts'));
      if (name.startsWith('.'))
        return load(
          path.resolve(path.dirname(full), name) +
            (path.extname(name) ? '' : '.ts'),
        );
      return require(name);
    },
    m,
    m.exports,
  );
  return m.exports;
}

const store = load('lib/training/store.ts'),
  invites = load('lib/training/invitations.ts'),
  policy = load('lib/training/invitation-policy.ts'),
  tokens = load('lib/training/tokens.ts'),
  rewards = load('lib/training/rewards.ts');
const ids = [],
  users = [],
  orders = [];
let prior;
const results = [];
async function enrol(name, extra = {}) {
  const input = {
    name,
    email: `invites-${crypto.randomUUID()}@example.invalid`,
    whatsapp: `+234${String(Math.floor(Math.random() * 1e10)).padStart(10, '0')}`,
    ...extra,
  };
  const r = await store.enrol(input, db);
  ids.push(r.id);
  const row = await store.findRegistration(r.id, db);
  users.push(row.pidUser);
  return row;
}
async function run() {
  prior = await store.programme(db);
  await db.$executeRaw`UPDATE training_programmes SET enabled=TRUE,zoomMeetingId='00000000000',zoomJoinUrl='https://zoom.us/j/00000000000',zoomVerifiedAt=NOW(3),zoomProvisionStatus='READY' WHERE id='china-import-training'`;
  await db.$executeRaw`UPDATE training_invite_settings SET enabled=TRUE WHERE programmeId='china-import-training'`;
  const owner = await enrol('Chinwe Okafor'),
    profile = await invites.invitationProfile(owner.id, db);
  assert.match(profile.url, /\/register\/invite\/[a-f0-9]{24}$/);
  assert(!profile.url.includes(owner.id));
  assert.equal(profile.publicRecognition, 0);
  const cookie = policy.inviteCookie(profile.code);
  assert.equal(policy.inviteFromCookie(cookie), profile.code);
  assert.equal(policy.inviteFromCookie(cookie + 'x'), null);
  assert.equal(
    policy.inviteFromCookie(cookie, Date.now() + 31 * 86400000),
    null,
  );
  results.push(
    'Public invitation URLs contain no private booking token; cookies reject forgery and expiry; recognition defaults private.',
  );
  const self = await enrol('Duplicate phone', {
    inviteCode: profile.code,
    whatsapp: owner.whatsapp,
  });
  assert.equal(
    (
      await db.$queryRaw`SELECT * FROM training_referrals WHERE referredId=${self.id}`
    ).length,
    0,
  );
  const repeated = await store.enrol(
    {
      name: owner.fullName,
      email: owner.email,
      whatsapp: owner.whatsapp,
      inviteCode: profile.code,
    },
    db,
  );
  assert.equal(repeated.queued, false);
  const invited = [];
  for (let i = 0; i < 10; i++)
    invited.push(await enrol('Friend ' + i, { inviteCode: profile.code }));
  assert.equal(await invites.confirmedCount(owner.id, db), 0);
  const first = invited[0];
  const proof = tokens.trainingEmailProof(first.id);
  assert.equal(tokens.validTrainingEmailProof(first.id, proof), true);
  assert.equal(tokens.validTrainingEmailProof(owner.id, proof), false);
  assert.notEqual(proof, tokens.trainingToken(first.id).split('.')[1]);
  const url =
    'http://localhost:3024/register/booking?token=' +
    encodeURIComponent(tokens.trainingToken(first.id)) +
    '&emailProof=' +
    proof;
  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Confirm my email/);
  assert.equal(await invites.confirmedCount(owner.id, db), 0);
  await Promise.all([
    invites.confirmTrainingEmail(first.id, db),
    invites.confirmTrainingEmail(first.id, db),
  ]);
  assert.equal(await invites.confirmedCount(owner.id, db), 1);
  const duplicate = await enrol('Shared phone friend', {
    inviteCode: profile.code,
    whatsapp: first.whatsapp,
  });
  await invites.confirmTrainingEmail(duplicate.id, db);
  const [held] =
    await db.$queryRaw`SELECT status FROM training_referrals WHERE referredId=${duplicate.id}`;
  assert.equal(held.status, 'REVIEW');
  assert.equal(await invites.confirmedCount(owner.id, db), 1);
  results.push(
    'Self/repeat registrations earn no credit; GET/email scanners earn none; explicit confirmation credits once; shared-phone confirmation stays in review.',
  );
  for (const r of invited.slice(1))
    await invites.confirmTrainingEmail(r.id, db);
  assert.equal(await invites.confirmedCount(owner.id, db), 10);
  await db.$executeRaw`UPDATE training_invite_profiles SET publicRecognition=TRUE WHERE registrationId=${owner.id}`;
  const { trainingLeaderboard } = load('lib/training/leaderboard.ts');
  const board = await trainingLeaderboard();
  const publicOwner = board.rows.find((r) => r.name === 'Chinwe O.');
  assert(publicOwner);
  assert.equal(publicOwner.total, 10);
  assert.equal(publicOwner.lifetimeTotal, 10);
  assert.equal(publicOwner.email, undefined);
  assert.equal(publicOwner.registrationId, undefined);
  results.push(
    'Weekly recognition includes opted-in inviters, batches their lifetime badge totals, and exposes no email or private registration ID.',
  );

  const [reward] =
    await db.$queryRaw`SELECT * FROM training_rewards WHERE registrationId=${owner.id}`;
  assert.equal(reward.status, 'AVAILABLE');
  for (let i = 0; i < 2; i++) {
    const pidOrder = 'QAINV-' + crypto.randomUUID();
    orders.push(pidOrder);
    await db.orders.create({
      data: {
        pidOrder,
        pidUser: owner.pidUser,
        status: 'saved',
        serviceCharge: '15',
        orderType: 'GENERAL',
        updatedAt: new Date(),
      },
    });
  }
  await db.users.update({
    where: { pidUser: owner.pidUser },
    data: { userStatus: 'AL2' },
  });
  try {
    await assert.rejects(
      () =>
        rewards.applyTrainingReward(owner.pidUser, orders[0], reward.code, db),
      /account is not available/,
    );
  } finally {
    await db.users.update({
      where: { pidUser: owner.pidUser },
      data: { userStatus: 'AL1' },
    });
  }
  results.push('Suspended accounts cannot redeem an earned reward.');
  const paymentId = 'QAINV-PAY-' + crypto.randomUUID();
  try {
    await db.payments.create({
      data: {
        payerName: 'Synthetic invitation test',
        txID: paymentId,
        txRef: paymentId,
        pidPayment: paymentId,
        pidUser: owner.pidUser,
        serviceName: 'PROCUREMENT',
        serviceID: orders[0],
        paymentStatus: 'PAID',
        amount: 1,
      },
    });
    await assert.rejects(
      () =>
        rewards.applyTrainingReward(owner.pidUser, orders[0], reward.code, db),
      /previous order has already been paid/,
    );
  } finally {
    await db.payments.deleteMany({ where: { pidPayment: paymentId } });
  }
  const reference = 'QAINV-CHECK-' + crypto.randomUUID();
  try {
    await db.$executeRaw`INSERT INTO procurement_paystack_checkouts(reference,pidOrder,pidUser,amountMinor,currency,snapshotJson) VALUES(${reference},${orders[0]},${owner.pidUser},100,'NGN','{}')`;
    await assert.rejects(
      () =>
        rewards.applyTrainingReward(owner.pidUser, orders[0], reward.code, db),
      /existing payment/,
    );
  } finally {
    await db.$executeRaw`DELETE FROM procurement_paystack_checkouts WHERE reference=${reference}`;
  }
  results.push(
    'Previous paid procurement orders and pending provider checkouts prevent first-order code application.',
  );
  const applied = await Promise.allSettled(
    orders.map((id) =>
      rewards.applyTrainingReward(owner.pidUser, id, reward.code, db),
    ),
  );
  assert.equal(
    applied.filter((r) => r.status === 'fulfilled').length,
    1,
    applied
      .map((r) => (r.status === 'rejected' ? r.reason.message : 'ok'))
      .join(' | '),
  );
  const [bound] =
    await db.$queryRaw`SELECT * FROM training_rewards WHERE registrationId=${owner.id}`;
  assert.equal(bound.status, 'RESERVED');
  assert(orders.includes(bound.pidOrder));
  const order = await db.orders.findUnique({
    where: { pidOrder: bound.pidOrder },
  });
  assert.equal(order.serviceCharge, '10');
  await assert.rejects(() =>
    rewards.applyTrainingReward(
      self.pidUser,
      orders.find((x) => x !== bound.pidOrder),
      reward.code,
      db,
    ),
  );
  await db
    .$transaction(async (tx) => {
      await rewards.consumeTrainingReward(tx, bound.pidOrder);
      throw Error('Simulated failed payment');
    })
    .catch(() => {});
  assert.equal(
    (
      await db.$queryRaw`SELECT status FROM training_rewards WHERE registrationId=${owner.id}`
    )[0].status,
    'RESERVED',
  );
  await db.$transaction((tx) =>
    rewards.consumeTrainingReward(tx, bound.pidOrder),
  );
  await db.$transaction((tx) =>
    rewards.consumeTrainingReward(tx, bound.pidOrder),
  );
  assert.equal(
    (
      await db.$queryRaw`SELECT status FROM training_rewards WHERE registrationId=${owner.id}`
    )[0].status,
    'USED',
  );
  results.push(
    '10 confirmations mint one personal reward; concurrent applications bind only one order at 10%; another account cannot redeem; failed payment rolls back consumption; confirmed payment consumes once.',
  );
  const registration = invited[1];
  await db.$executeRaw`UPDATE training_registrations SET status='CANCELLED' WHERE id=${registration.id}`;
  assert.equal(await invites.confirmedCount(owner.id, db), 9);
  await db.$transaction((tx) => invites.syncReward(owner.id, tx));
  assert.equal(
    (
      await db.$queryRaw`SELECT status FROM training_rewards WHERE registrationId=${owner.id}`
    )[0].status,
    'USED',
  );
  results.push(
    'Cancelled registrations leave eligible totals; earned paid commitments are preserved.',
  );
  console.log(results.join('\n'));
}
run()
  .catch((e) => {
    console.error(e.stack);
    process.exitCode = 1;
  })
  .finally(async () => {
    for (const id of orders)
      await db.orders.deleteMany({ where: { pidOrder: id } });
    for (const id of ids.reverse()) {
      await db.$executeRaw`DELETE FROM training_outbox WHERE registrationId=${id}`;
      await db.$executeRaw`DELETE FROM training_registrations WHERE id=${id}`;
    }
    for (const id of users)
      await db.users.deleteMany({
        where: { pidUser: id, userEmail: { endsWith: '@example.invalid' } },
      });
    if (prior)
      await db.$executeRaw`UPDATE training_programmes SET enabled=${!!prior.enabled},zoomMeetingId=${prior.zoomMeetingId},zoomJoinUrl=${prior.zoomJoinUrl},zoomVerifiedAt=${prior.zoomVerifiedAt},zoomProvisionStatus=${prior.zoomProvisionStatus} WHERE id='china-import-training'`;
    await db.$disconnect();
  });
