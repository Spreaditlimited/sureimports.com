// Isolated preview database only. All email and account side effects are stubbed.
require('../../scripts/group-buy/local-db.cjs');
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  ts = require('typescript');
const { PrismaClient } = require('@prisma/client'),
  { randomUUID } = require('node:crypto');
const db = new PrismaClient(),
  cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (!fs.existsSync(file) && file.endsWith('.ts'))
    file = fs.existsSync(file + 'x') ? file + 'x' : file.slice(0, -3) + '.js';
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
    if (id === 'server-only') return {};
    if (id === '@/lib/prisma') return { prisma: db };
    if (id === '@/lib/webinar/server')
      return {
        queueAccountWelcome: () => {
          throw Error('Account effects must be deferred until commit');
        },
      };
    if (id === '@/lib/email/xMail')
      return {
        __esModule: true,
        default: async () => ({ accepted: ['local-only'] }),
      };
    if (id === '@/lib/mail')
      return {
        sendMail: () => {
          throw Error('REAL EMAIL FORBIDDEN');
        },
      };
    if (id === '@/lib/marketing/contactLedger')
      return { requestMarketingOptIn: async () => {} };
    if (id === '@/lib/marketing/cutover')
      return { belongsToSesMarketing: () => false };
    if (id === '@/lib/affiliate/attribution')
      return {
        resolveAffiliateReference: async () => 'NO_REF',
        claimAffiliateAttribution: async () => {},
      };
    if (id === '@/lib/email/config/nodemailerConfig')
      return {
        default: {
          sendMail: async () => {
            throw Error('REAL EMAIL FORBIDDEN');
          },
        },
      };
    if (id.startsWith('@/')) return load(path.resolve(id.slice(2) + '.ts'));
    if (id.startsWith('.'))
      return load(path.resolve(path.dirname(file), id + '.ts'));
    return require(id);
  });
  return out;
}
const { publicShippingInput, savePublicShippingRequest } = load(
  'lib/shipping/publicRequest.ts',
);
const { dispatchWarehouseEmails } = load('lib/warehouse/notifications.ts');
const { warehouseStore } = load('lib/warehouse/store.ts');
const emails = [];
async function input(email) {
  const country = await db.country.findFirstOrThrow({
    where: { countryName: 'Nigeria' },
  });
  const plan = await db.shippingplan.findFirstOrThrow({
    where: {
      countryId: country.pidCountry,
      shippingPlanName: 'NORMAL_SHIPPING',
    },
  });
  return publicShippingInput({
    requestKey: randomUUID(),
    account: {
      email,
      firstName: 'Shipping',
      lastName: 'Preview',
      country: 'Nigeria',
    },
    request: {
      shippingName: 'Account onboarding walkthrough',
      shippingTo: country.pidCountry,
      shippingPlan: plan.pidShippingPlan,
      grossWeight: '5 kg',
      whatsappNumber: '0806 123 4567',
      expectedProducts: [
        { name: 'Phone cables', quantity: '50', info: 'Black USB-C' },
      ],
    },
  });
}
async function jobs(workspaceId) {
  return db.$queryRaw`SELECT n.*,e.payload,e.action FROM warehouse_notifications n JOIN warehouse_events e ON e.id=n.eventId WHERE n.workspaceId=${workspaceId}`;
}
(async () => {
  const stamp = Date.now(),
    fresh = await input(`shipping-onboard-${stamp}@example.invalid`);
  emails.push(fresh.account.email);
  assert.equal(fresh.request.whatsappNumber, '+2348061234567');
  assert.throws(() =>
    publicShippingInput({
      ...fresh,
      request: { ...fresh.request, expectedProducts: [] },
    }),
  );
  const first = await savePublicShippingRequest(db, fresh, null);
  assert.equal(first.status, 'ready');
  assert.equal(first.createdNewAccount, true);
  assert.equal(first.user.userCid, 'PENDING');
  assert.equal(first.user.country, 'Nigeria');
  assert.equal(first.user.loginStatus, 'RESET');
  assert.match(first.user.userPassword, /^\$2/);
  assert.ok(first.user.cidStatus.length >= 40);
  assert.ok(
    new Date(first.user.loginStamp).getTime() > Date.now() + 47 * 3600000,
  );
  const shipment = await db.shipping_only.findUniqueOrThrow({
    where: { pidShippingOnly: first.reference },
  });
  assert.equal(shipment.trackingNumber, '');
  assert.equal(shipment.pidUser, first.user.pidUser);
  const workspace = await warehouseStore(db).read(
    { id: first.user.pidUser, kind: 'CUSTOMER' },
    first.workspaceId,
  );
  assert.equal(workspace.document.expectedProducts[0].name, 'Phone cables');
  assert.equal(workspace.document.publicRequestFingerprint, undefined);
  const queued = await jobs(first.workspaceId);
  assert.equal(queued.length, 1);
  assert.equal(queued[0].action, 'account_setup');
  assert.ok(!String(queued[0].payload).includes(first.user.cidStatus));
  const guestRetry = await savePublicShippingRequest(db, fresh, null);
  assert.equal(guestRetry.status, 'login_required');
  const retry = await savePublicShippingRequest(db, fresh, first.user.pidUser);
  assert.equal(retry.created, false);
  assert.equal(retry.reference, first.reference);
  assert.equal((await jobs(first.workspaceId)).length, 1);
  await assert.rejects(
    () =>
      savePublicShippingRequest(
        db,
        { ...fresh, request: { ...fresh.request, shippingName: 'Changed' } },
        first.user.pidUser,
      ),
    /already saved/,
  );
  const existingInput = { ...fresh, requestKey: randomUUID() };
  assert.equal(
    (await savePublicShippingRequest(db, existingInput, null)).status,
    'login_required',
  );
  const signedIn = await savePublicShippingRequest(
    db,
    existingInput,
    first.user.pidUser,
  );
  assert.equal(signedIn.createdNewAccount, false);
  assert.equal((await jobs(signedIn.workspaceId)).length, 0);
  assert.equal(
    (
      await savePublicShippingRequest(
        db,
        { ...fresh, account: undefined },
        'MISSING-USER',
      )
    ).status,
    'login_required',
  );
  // Fail after creating the account; all writes must roll back.
  const broken = await input(`shipping-rollback-${stamp}@example.invalid`);
  emails.push(broken.account.email);
  const failingDb = {
    $transaction: (callback, options) =>
      db.$transaction(
        (tx) =>
          callback(
            new Proxy(tx, {
              get(target, key) {
                if (key === 'shipping_only')
                  return {
                    findUnique: target.shipping_only.findUnique.bind(
                      target.shipping_only,
                    ),
                    create: async () => {
                      throw Error('INJECTED_SHIPMENT_FAILURE');
                    },
                  };
                const v = target[key];
                return typeof v === 'function' ? v.bind(target) : v;
              },
            }),
          ),
        options,
      ),
  };
  await assert.rejects(
    () => savePublicShippingRequest(failingDb, broken, null),
    /INJECTED_SHIPMENT_FAILURE/,
  );
  assert.equal(
    await db.users.findUnique({ where: { userEmail: broken.account.email } }),
    null,
  );
  const concurrent = await input(`shipping-parallel-${stamp}@example.invalid`);
  emails.push(concurrent.account.email);
  const parallel = await Promise.all([
    savePublicShippingRequest(db, concurrent, null),
    savePublicShippingRequest(db, concurrent, null),
  ]);
  assert.equal(parallel.filter((r) => r.status === 'ready').length, 1);
  assert.equal(parallel.filter((r) => r.status === 'login_required').length, 1);
  // Never send externally: restrict worker query to this fixture, inject accepted transport.
  process.env.WAREHOUSE_EMAILS_ENABLED = 'true';
  let deliveries = 0;
  const fixtureDb = new Proxy(db, {
    get(target, key) {
      if (key === '$queryRaw')
        return (sql, ...values) => {
          if (sql.join('').includes('LIMIT 40'))
            return target.$queryRaw`SELECT n.id,n.workspaceId,n.recipientId,n.recipientKind,e.summary,e.action,w.originId,w.originKind,w.pidUser FROM warehouse_notifications n JOIN warehouse_events e ON e.id=n.eventId JOIN warehouse_workspaces w ON w.id=n.workspaceId WHERE n.status='PENDING' AND n.availableAt<=NOW(3) AND w.id=${first.workspaceId}`;
          return target.$queryRaw(sql, ...values);
        };
      const v = target[key];
      return typeof v === 'function' ? v.bind(target) : v;
    },
  });
  const send = async (mail) => {
    deliveries++;
    assert.equal(mail.to, fresh.account.email);
    assert.equal(mail.subject, 'Set up your Sure Imports account');
    assert.ok(mail.text.includes(encodeURIComponent(first.user.cidStatus)));
    assert.ok(mail.html.includes('Choose my password'));
    return { accepted: [mail.to], messageId: 'LOCAL-ONBOARDING-ACCEPTED' };
  };
  assert.equal((await dispatchWarehouseEmails(fixtureDb, send)).sent, 1);
  assert.equal((await dispatchWarehouseEmails(fixtureDb, send)).sent, 0);
  assert.equal(deliveries, 1);
  await db.$executeRaw`UPDATE warehouse_notifications SET status='PENDING' WHERE workspaceId=${first.workspaceId}`;
  await db.users.update({
    where: { pidUser: first.user.pidUser },
    data: { loginStamp: new Date(Date.now() - 1000).toISOString() },
  });
  assert.equal((await dispatchWarehouseEmails(fixtureDb, send)).sent, 0);
  assert.equal(deliveries, 1);
  assert.equal((await jobs(first.workspaceId))[0].status, 'CANCELLED');
  const { POST: resetPassword } = load(
    'app/api/auth/password-reset-link/route.ts',
  );
  const resetBody = {
    pidUser: first.user.pidUser,
    resetCode: first.user.cidStatus,
    password: 'Local-new-shipping-password!',
    confirmPassword: 'Local-new-shipping-password!',
  };
  const resetRequest = () =>
    new Request('http://localhost/api/auth/password-reset-link', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(resetBody),
    });
  assert.equal((await resetPassword(resetRequest())).status, 401);
  await db.users.update({
    where: { pidUser: first.user.pidUser },
    data: { loginStamp: new Date(Date.now() + 3600000).toISOString() },
  });
  assert.equal((await resetPassword(resetRequest())).status, 200);
  assert.equal((await resetPassword(resetRequest())).status, 401);
  const activated = await db.users.findUniqueOrThrow({
    where: { pidUser: first.user.pidUser },
  });
  assert.equal(activated.userCid, 'VERIFIED');
  assert.equal(activated.cidStatus, null);
  assert.ok(
    require('bcryptjs').compareSync(resetBody.password, activated.userPassword),
  );
  console.log(
    'PASS: fresh-account onboarding, existing-account protection, idempotency, atomic rollback, concurrent submissions, private data and stubbed setup-email delivery/expiry.',
  );
})()
  .finally(async () => {
    // Remove only synthetic accounts and dependent fixtures created by this test.
    const users = await db.users.findMany({
      where: { userEmail: { in: emails } },
      select: { pidUser: true },
    });
    for (const { pidUser } of users) {
      const workspaces =
        await db.$queryRaw`SELECT id FROM warehouse_workspaces WHERE pidUser=${pidUser}`;
      for (const { id } of workspaces) {
        await db.$executeRaw`DELETE FROM warehouse_notifications WHERE workspaceId=${id}`;
        await db.$executeRaw`DELETE FROM warehouse_events WHERE workspaceId=${id}`;
        await db.$executeRaw`DELETE FROM warehouse_workspaces WHERE id=${id}`;
      }
      await db.shipping_only.deleteMany({ where: { pidUser } });
      await db.users.delete({ where: { pidUser } });
    }
    await db.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
