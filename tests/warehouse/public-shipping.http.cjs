require('../../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict'),
  { randomUUID } = require('node:crypto'),
  fs = require('node:fs'),
  { PrismaClient } = require('@prisma/client');
const db = new PrismaClient(),
  site = 'http://localhost:3034';
async function post(body, cookie = '') {
  const r = await fetch(site + '/api/public/shipping-only/bootstrap-request', {
    method: 'POST',
    headers: { origin: site, 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  });
  const b = await r.json();
  return { r, b };
}
(async () => {
  const options = await (await fetch(site + '/api/shipping/options')).json(),
    country = options.find((c) => c.countryName === 'Nigeria'),
    plan = country.shippingPlans.find(
      (p) => p.shippingPlanName === 'NORMAL_SHIPPING',
    );
  const email = `shipping-browser-${Date.now()}@example.invalid`;
  const input = {
    requestKey: randomUUID(),
    account: {
      firstName: 'Shipping',
      lastName: 'Customer',
      country: 'Nigeria',
      email,
    },
    request: {
      shippingName: 'New customer shipping request',
      whatsappNumber: '0806 123 4567',
      shippingTo: country.pidCountry,
      shippingPlan: plan.pidShippingPlan,
      grossWeight: '5',
      expectedProducts: [
        { name: 'USB-C charging cables', quantity: '50', info: 'Black' },
      ],
    },
  };
  const { r, b } = await post(input);
  assert.equal(r.status, 200, JSON.stringify(b));
  assert.equal(b.createdNewAccount, true);
  assert.match(
    b.redirectTo,
    /^\/dashboard\/warehouse\/[^?]+\?account=created$/,
  );
  const cookie = r.headers.get('set-cookie');
  assert.ok(cookie.includes('HttpOnly'));
  assert.ok(cookie.includes('SameSite=lax'));
  assert.ok(!JSON.stringify(b).includes('resetCode'));
  const session = cookie.split(';')[0];
  const me = await fetch(site + '/api/auth/me', {
    headers: { cookie: session },
  });
  assert.equal(me.status, 200);
  const user = (await me.json()).user;
  assert.equal(user.userEmail, email);
  const record = await fetch(
    site + b.redirectTo.split('?')[0].replace('/dashboard/', '/api/'),
    { headers: { cookie: session } },
  );
  assert.equal(record.status, 200);
  const saved = await record.json();
  assert.equal(saved.document.expectedProducts[0].quantity, '50');
  assert.equal(saved.document.publicRequestFingerprint, undefined);
  const guest = await post(input);
  assert.equal(guest.r.status, 409);
  assert.equal(guest.b.statusx, 'ACCOUNT_EXISTS_LOGIN_REQUIRED');
  assert.ok(guest.b.loginPath.includes('resume-shipping-only'));
  assert.equal(guest.r.headers.get('set-cookie'), null);
  const repeat = await post(input, session);
  assert.equal(repeat.r.status, 200);
  assert.equal(repeat.b.trackingNumber, b.trackingNumber);
  const page = await fetch(site + b.redirectTo, {
    headers: { cookie: session },
  });
  assert.equal(page.status, 200);
  assert.equal(page.url, site + b.redirectTo);
  assert.ok((await page.text()).includes('accountCreated')); // Banner renders after the client loads its owned workspace.
  const [queue] =
    await db.$queryRaw`SELECT n.status FROM warehouse_notifications n JOIN warehouse_workspaces w ON w.id=n.workspaceId WHERE w.originId=${b.trackingNumber}`;
  assert.equal(queue.status, 'PENDING');
  fs.writeFileSync(
    '.local/warehouse-review/public-shipping-onboarding.json',
    JSON.stringify(
      {
        localOnly: true,
        email,
        reference: b.trackingNumber,
        workspaceId: saved.id,
        customerUrl: site + b.redirectTo,
      },
      null,
      2,
    ),
  );
  console.log(
    'PASS: guest HTTP submission creates account, sets secure session, opens dashboard; existing email requires sign-in; retry deduplicates; setup email queued locally without delivery.',
  );
})()
  .finally(() => db.$disconnect())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
