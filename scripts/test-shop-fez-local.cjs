const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict'),
  crypto = require('crypto');
const root = path.resolve(__dirname, '..'),
  ts = require(root + '/node_modules/typescript');
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    f,
  );
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, '127.0.0.1');
assert.equal(u.port, '13317');
assert.equal(u.pathname, '/sureimports_cms_preview');
const fixtures = [],
  generalFixtures = [],
  sourceFixtures = [];
const { PrismaClient } = require(root + '/node_modules/@prisma/client'),
  db = new PrismaClient();
const { shopDeliveryStore } = require(root + '/lib/fez/shop-store.ts'),
  { processShopFezJobs } = require(root + '/lib/fez/shop-worker.ts'),
  { FezApiError } = require(root + '/lib/fez/client.ts'),
  { shopParcel, shopShipmentPayload } = require(
    root + '/lib/fez/shop-policy.ts',
  ),
  { savePhoneDevices } = require(root + '/lib/shop/devices.ts'),
  { validImei } = require(root + '/lib/shop/device-policy.ts'),
  { assertDeliveryNotPending } = require(root + '/lib/shop/delivery-lock.ts');
const env = {
    FEZ_DELIVERIES_ENABLED: '1',
    FEZ_DELIVERY_BOOKING_ENABLED: '1',
    WARRANTY_FEZ_BOOKING_ENABLED: '0',
    FEZ_ENVIRONMENT: 'production',
    FEZ_ORG_SECRET_KEY: 'local-simulated-fez-secret',
  },
  store = shopDeliveryStore(db, env),
  actor = 'QA_FEZ_ADMIN';
const pickup = {
    name: 'QA pickup',
    phone: '08000000001',
    email: 'hub@example.test',
    address: 'Local preview address',
    city: 'Ikeja',
    state: 'Lagos',
  },
  recipient = {
    ...pickup,
    name: 'QA recipient',
    state: 'Enugu',
    city: 'Enugu',
    email: '',
  };
const parcel = {
  pickup,
  recipient,
  weightKg: 1,
  valueNaira: '100000',
  description: 'QA preview parcel',
  instructions: '',
};
let assertions = 0;
const pass = (s) => {
  assertions++;
  console.log('PASS ' + s);
};
function carrier() {
  let creates = 0,
    quotes = 0,
    uncertain = false,
    rising = false,
    recovered = '',
    raw = 'Pending Pick-Up';
  return {
    client: {
      checkConnection: async () => ({
        authenticated: true,
        environment: 'production',
      }),
      quote: async () => ({
        totalMinor: ++quotes > 1 && rising ? 300000 : 250000,
        currency: 'NGN',
      }),
      create: async (p) => {
        creates++;
        assert.equal(p[0].isItemCod, false);
        assert.equal(p[0].recipientEmail, undefined);
        if (uncertain) throw new FezApiError('QA_TIMEOUT', true);
        return {
          trackingId: 'QA-FEZ-' + crypto.randomUUID(),
          rawStatus: raw,
          trackingUrl: '',
        };
      },
      search: async () => ({
        trackingId: recovered,
        rawStatus: raw,
        trackingUrl: '',
      }),
      track: async (id) => ({
        trackingId: id,
        rawStatus: raw,
        trackingUrl: '',
      }),
    },
    creates: () => creates,
    timeout: () => (uncertain = true),
    rise: () => (rising = true),
    find: () => (recovered = 'QA-RECOVERED-' + crypto.randomUUID()),
    status: (s) => (raw = s),
  };
}
async function fixture(kind = 'laptop', state = 'DELIVERED') {
  const ref = 'QA_FEZ_SHOP_' + crypto.randomUUID(),
    pid = 'QA_PRODUCT_' + crypto.randomUUID();
  await db.store.create({
    data: {
      pidProduct: pid,
      productName: 'Local QA ' + kind,
      productCategory: kind,
    },
  });
  await db.store_sales.create({
    data: {
      pidStore: ref,
      pidProduct: pid,
      pidUser: 'QA_FEZ_CUSTOMER',
      product_name: 'Local QA ' + kind,
      unit_price: '100000',
      total_price: '100000',
      quantity: '1',
      status: state,
    },
  });
  fixtures.push({ ref, pid });
  return ref;
}
async function job(id) {
  return (await db.$queryRaw`SELECT * FROM shop_fez_jobs WHERE id=${id}`)[0];
}
async function quote(ref, c) {
  const r = await store.change(ref, actor, true, {
    action: 'quote',
    requestKey: crypto.randomUUID(),
    parcel,
  });
  await processShopFezJobs(db, { source: env, client: c.client, jobId: r.id });
  return r.id;
}
async function book(ref, id) {
  return store.change(ref, actor, true, {
    action: 'book',
    jobId: id,
    authoriseCharge: true,
    confirmedParcel: true,
    authorizedTotalMinor: 250000,
  });
}
(async () => {
  const p = shopParcel(parcel);
  assert.equal(shopShipmentPayload(p, 'QA-REF')[0].pickUpState, 'Lagos');
  assert.equal(p.valueMinor, 10000000);
  assert.throws(() => shopParcel({ ...parcel, weightKg: 0.5 }));
  assert.throws(() =>
    shopParcel({ ...parcel, recipient: { ...recipient, state: 'Invalid' } }),
  );
  pass(
    'explicit domestic route, optional recipient email and packed weight validated',
  );
  const r1 = await fixture(),
    f1 = carrier(),
    requestKey = crypto.randomUUID();
  const a = await store.change(r1, actor, true, {
      action: 'quote',
      requestKey,
      parcel,
    }),
    b = await store.change(r1, actor, true, {
      action: 'quote',
      requestKey,
      parcel,
    });
  assert.equal(a.id, b.id);
  await processShopFezJobs(db, { source: env, client: f1.client, jobId: a.id });
  assert.equal((await job(a.id)).status, 'QUOTED');
  assert.equal(f1.creates(), 0);
  await assert.rejects(
    store.change(r1, actor, true, {
      action: 'quote',
      requestKey: crypto.randomUUID(),
      parcel,
    }),
  );
  pass(
    'quote persisted without creating a shipment; repeated requests return the same job',
  );
  await assert.rejects(
    store.change(r1, actor, false, {
      action: 'book',
      jobId: a.id,
      authoriseCharge: true,
      confirmedParcel: true,
      authorizedTotalMinor: 250000,
    }),
    (e) => e.status === 403,
  );
  await assert.rejects(
    store.change(r1, actor, true, {
      action: 'book',
      jobId: a.id,
      authoriseCharge: true,
      confirmedParcel: true,
      authorizedTotalMinor: 1,
    }),
  );
  await book(r1, a.id);
  process.env.FEZ_DELIVERIES_ENABLED = '1';
  await assert.rejects(assertDeliveryNotPending(db, r1));
  await Promise.all([
    processShopFezJobs(db, { source: env, client: f1.client, jobId: a.id }),
    processShopFezJobs(db, { source: env, client: f1.client, jobId: a.id }),
  ]);
  assert.equal(f1.creates(), 1);
  assert.equal((await job(a.id)).status, 'BOOKED');
  assert.equal(
    (await db.store_sales.findUnique({ where: { pidStore: r1 } })).status,
    'DELIVERED',
  );
  pass(
    'charge permission, exact total and concurrency gates; one carrier call; order remains Arrived',
  );
  const r2 = await fixture(),
    f2 = carrier(),
    j2 = await quote(r2, f2);
  f2.timeout();
  await book(r2, j2);
  await processShopFezJobs(db, { source: env, client: f2.client, jobId: j2 });
  assert.equal((await job(j2)).status, 'UNCERTAIN');
  await assert.rejects(
    store.change(r2, actor, true, { action: 'cancel', jobId: j2 }),
  );
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${j2}`;
  await processShopFezJobs(db, { source: env, client: f2.client, jobId: j2 });
  assert.equal(f2.creates(), 1);
  f2.find();
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${j2}`;
  await processShopFezJobs(db, { source: env, client: f2.client, jobId: j2 });
  assert.equal((await job(j2)).status, 'BOOKED');
  assert.equal(f2.creates(), 1);
  pass(
    'ambiguous booking remains blocked and reconciles by reference without resubmitting',
  );
  const r3 = await fixture(),
    f3 = carrier(),
    j3 = await quote(r3, f3);
  f3.rise();
  await book(r3, j3);
  await processShopFezJobs(db, { source: env, client: f3.client, jobId: j3 });
  assert.equal((await job(j3)).status, 'FAILED');
  assert.equal(f3.creates(), 0);
  await store.change(r3, actor, true, { action: 'cancel', jobId: j3 });
  pass(
    'carrier price increase pauses before spend and allows cancelling the unbooked quote',
  );
  const r4 = await fixture(),
    f4 = carrier(),
    j4 = await quote(r4, f4);
  await db.store_sales.update({
    where: { pidStore: r4 },
    data: { quantity: '2' },
  });
  await assert.rejects(book(r4, j4));
  pass('changed order invalidates the reviewed quote');
  const r5 = await fixture('phone'),
    f5 = carrier(),
    j5 = await quote(r5, f5);
  await assert.rejects(book(r5, j5), /IMEI/);
  let serial = '99000000' + String(Date.now()).slice(-6);
  serial += Array.from({ length: 10 }, (_, i) => String(i)).find((v) =>
    validImei(serial + v),
  );
  await savePhoneDevices(
    db,
    r5,
    r5,
    [{ unit: 1, imeiCount: 1, imei1: serial, imei2: '' }],
    0,
    actor,
  );
  await book(r5, j5);
  await assert.rejects(
    savePhoneDevices(
      db,
      r5,
      r5,
      [{ unit: 1, imeiCount: 1, imei1: serial, imei2: '' }],
      1,
      actor,
    ),
  );
  pass(
    'phone delivery requires saved IMEIs and freezes identifier edits while booking is pending',
  );
  const r6 = await fixture('laptop', 'PAID');
  await assert.rejects(quote(r6, carrier()));
  pass('orders not yet Arrived cannot request last-mile delivery');
  const r7 = await fixture(),
    f7 = carrier(),
    j7 = await quote(r7, f7);
  await book(r7, j7);
  await processShopFezJobs(db, {
    source: { ...env, FEZ_ORG_SECRET_KEY: 'different-account' },
    client: f7.client,
    jobId: j7,
  });
  assert.equal(f7.creates(), 0);
  pass('changed carrier account blocks creation');
  const r8 = await fixture(),
    f8 = carrier(),
    j8 = await quote(r8, f8);
  await db.$executeRaw`UPDATE shop_fez_jobs SET quoteExpiresAt=DATE_SUB(NOW(3),INTERVAL 1 HOUR) WHERE id=${j8}`;
  await assert.rejects(book(r8, j8));
  pass('expired quote cannot authorise a charge');
  f1.status('Delivered');
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${a.id}`;
  await processShopFezJobs(db, { source: env, client: f1.client, jobId: a.id });
  assert.equal(
    (await db.store_sales.findUnique({ where: { pidStore: r1 } })).status,
    'COMPLETED',
  );
  const auditCount = async () =>
    Number(
      (
        await db.$queryRaw`SELECT COUNT(*) n FROM admin_activity_requests WHERE targetId=${r1} AND actorId='system:fez'`
      )[0].n,
    );
  assert.equal(await auditCount(), 1);
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${a.id}`;
  await processShopFezJobs(db, { source: env, client: f1.client, jobId: a.id });
  assert.equal(await auditCount(), 1);
  pass(
    'confirmed delivery completes the linked shop order with one atomic system audit entry; repeats are idempotent',
  );
  f1.status('Dispatched');
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${a.id}`;
  await processShopFezJobs(db, { source: env, client: f1.client, jobId: a.id });
  assert.equal((await job(a.id)).providerStatus, 'Delivered');
  assert.equal(
    (await db.store_sales.findUnique({ where: { pidStore: r1 } })).status,
    'COMPLETED',
  );
  pass('late tracking statuses cannot regress delivered carrier status');
  const rn = await fixture(),
    fn = carrier(),
    jn = await quote(rn, fn);
  await book(rn, jn);
  await processShopFezJobs(db, { source: env, client: fn.client, jobId: jn });
  for (const status of [
    'Dispatched',
    'Failed',
    'Undelivered',
    'Cancelled',
    'Returned',
    'Delivery completed?',
  ]) {
    fn.status(status);
    await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${jn}`;
    await processShopFezJobs(db, { source: env, client: fn.client, jobId: jn });
    assert.equal(
      (await db.store_sales.findUnique({ where: { pidStore: rn } })).status,
      'DELIVERED',
    );
  }
  pass(
    'in-transit, failed, undelivered, cancelled, returned and unknown statuses never complete a shop order',
  );
  await db.store_sales.update({
    where: { pidStore: rn },
    data: { quantity: '2' },
  });
  fn.status('Delivered');
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${jn}`;
  await processShopFezJobs(db, { source: env, client: fn.client, jobId: jn });
  assert.equal(
    (await db.store_sales.findUnique({ where: { pidStore: rn } })).status,
    'DELIVERED',
  );
  assert.equal(
    (await job(jn)).lastError,
    'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED',
  );
  pass(
    'an order edited after booking keeps the carrier delivery confirmation but requires review before completing the order',
  );
  const fp = carrier();
  await processShopFezJobs(db, { source: env, client: fp.client, jobId: j5 });
  await db.$executeRaw`DELETE i FROM shop_phone_imeis i JOIN shop_phone_devices d ON d.id=i.deviceId WHERE d.saleId=${r5}`;
  fp.status('Delivered');
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${j5}`;
  await processShopFezJobs(db, { source: env, client: fp.client, jobId: j5 });
  assert.equal(
    (await db.store_sales.findUnique({ where: { pidStore: r5 } })).status,
    'DELIVERED',
  );
  assert.equal(
    (await job(j5)).lastError,
    'FEZ_DELIVERED_ORDER_REVIEW_REQUIRED',
  );
  pass('automatic delivery cannot bypass missing phone IMEIs');
  const gid = crypto.randomUUID(),
    generalRef = 'DELIVERY-' + gid;
  await db.$executeRaw`INSERT INTO fez_deliveries(id,reference,relatedReference,createdBy) VALUES(${gid},${generalRef},'QA Victoria Island test',${actor})`;
  generalFixtures.push(generalRef);
  const fg = carrier(),
    jg = await quote(generalRef, fg);
  const general = await store.read(generalRef);
  assert.equal(general.kind, 'GENERAL');
  assert.equal(general.relatedReference, 'QA Victoria Island test');
  assert.deepEqual(general.items, []);
  await book(generalRef, jg);
  await processShopFezJobs(db, { source: env, client: fg.client, jobId: jg });
  assert.equal((await job(jg)).status, 'BOOKED');
  assert.equal(fg.creates(), 1);
  fg.status('Delivered');
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${jg}`;
  await processShopFezJobs(db, { source: env, client: fg.client, jobId: jg });
  assert.equal((await job(jg)).providerStatus, 'Delivered');
  assert.equal(
    await db.store_sales.count({ where: { pidStore: generalRef } }),
    0,
  );
  pass('standalone deliveries book without inventing shop orders or payments');
  const { deliverDeliveryNotifications } = require(
    root + '/lib/fez/delivery-notifications.ts',
  );
  const mailSource = { ...env, FEZ_DELIVERY_EMAILS_ENABLED: '1' },
    sent = [];
  const deliver = (
    id,
    send = async (mail) => {
      sent.push(mail);
    },
  ) =>
    deliverDeliveryNotifications(db, { source: mailSource, jobId: id, send });
  const notices = (id) =>
    db.$queryRaw`SELECT * FROM shop_fez_notifications WHERE jobId=${id} ORDER BY noticeOrder`;
  assert((await notices(jg)).every((n) => n.status === 'NEEDS_EMAIL'));
  assert.equal((await deliver(jg)).sent, 0);
  const frozen = JSON.stringify((await job(jg)).payload);
  await store.change(generalRef, actor, false, {
    action: 'email',
    jobId: jg,
    email: 'qa-tracking@example.test',
    confirmedEmail: true,
  });
  await Promise.all([deliver(jg), deliver(jg)]);
  assert.equal(sent.length, 1);
  assert(sent[0].html.includes('/track/local/'));
  assert.equal(JSON.stringify((await job(jg)).payload), frozen);
  assert.equal(fg.creates(), 1);
  await store.change(generalRef, actor, false, {
    action: 'email',
    jobId: jg,
    email: 'qa-tracking@example.test',
    confirmedEmail: true,
  });
  await deliver(jg);
  assert.equal(sent.length, 1);
  await assert.rejects(
    store.change(generalRef, actor, false, {
      action: 'email',
      jobId: jg,
      email: 'wrong\naddress',
      confirmedEmail: true,
    }),
  );
  await assert.rejects(
    store.change(generalRef, actor, false, {
      action: 'email',
      jobId: jg,
      email: 'first@example.test,second@example.test',
      confirmedEmail: true,
    }),
  );
  pass(
    'missing email never fabricates a recipient; saving one queues current tracking once without changing the carrier booking',
  );
  const re = await fixture(),
    fe = carrier(),
    je = await quote(re, fe);
  await db.$executeRaw`UPDATE shop_fez_jobs SET notificationEmail='qa-status@example.test' WHERE id=${je}`;
  await book(re, je);
  await processShopFezJobs(db, { source: env, client: fe.client, jobId: je });
  assert.equal((await notices(je)).length, 1);
  await deliver(je);
  for (const status of [
    'Pending Pick-Up',
    'Picked Up',
    'picked-up',
    'Dispatched',
    'In Transit',
    'Out for delivery',
    'out-for-delivery',
    'In Transit',
    'Delivered',
    'Delivered',
    'Dispatched',
  ]) {
    fe.status(status);
    await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${je}`;
    await processShopFezJobs(db, { source: env, client: fe.client, jobId: je });
    await deliver(je);
  }
  assert.deepEqual(
    (await notices(je)).map((n) => n.carrierStatus),
    ['SCHEDULED', 'COLLECTED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'],
  );
  assert((await notices(je)).every((n) => n.status === 'SENT'));
  pass(
    'booking plus pickup, transit, out-for-delivery and delivered updates queue exactly five emails despite duplicate reports and regression',
  );
  const rf = await fixture(),
    ff = carrier(),
    jf = await quote(rf, ff);
  await db.$executeRaw`UPDATE shop_fez_jobs SET notificationEmail='qa-failure@example.test' WHERE id=${jf}`;
  await book(rf, jf);
  await processShopFezJobs(db, { source: env, client: ff.client, jobId: jf });
  let failures = 0;
  await deliver(jf, async () => {
    failures++;
    throw Object.assign(Error('synthetic connect failure'), {
      code: 'ECONNECTION',
    });
  });
  assert.equal((await notices(jf))[0].status, 'PENDING');
  await deliver(jf);
  assert.equal((await notices(jf))[0].status, 'PENDING');
  ff.status('Picked Up');
  await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${jf}`;
  await processShopFezJobs(db, { source: env, client: ff.client, jobId: jf });
  assert.equal((await deliver(jf)).sent, 0);
  await db.$executeRaw`UPDATE shop_fez_notifications SET availableAt=NOW(3) WHERE jobId=${jf}`;
  await deliver(jf);
  assert.equal((await notices(jf))[0].status, 'SENT');
  assert.equal((await notices(jf))[1].status, 'PENDING');
  await deliver(jf);
  assert.equal((await notices(jf))[1].status, 'SENT');
  assert.equal(failures, 1);
  pass(
    'known pre-acceptance failures back off; a later status email waits for the earlier notice rather than arriving out of order',
  );
  const ru = await fixture(),
    fu = carrier(),
    ju = await quote(ru, fu);
  await db.$executeRaw`UPDATE shop_fez_jobs SET notificationEmail='qa-uncertain@example.test' WHERE id=${ju}`;
  await book(ru, ju);
  await processShopFezJobs(db, { source: env, client: fu.client, jobId: ju });
  let uncertainSends = 0;
  await deliver(ju, async () => {
    uncertainSends++;
    throw Object.assign(Error('synthetic SMTP timeout'), {
      code: 'ETIMEDOUT',
      command: 'DATA',
    });
  });
  assert.equal((await notices(ju))[0].status, 'REVIEW');
  await deliver(ju, async () => {
    uncertainSends++;
  });
  assert.equal(uncertainSends, 1);
  await assert.rejects(
    store.change(ru, actor, false, {
      action: 'email',
      jobId: ju,
      email: 'qa-uncertain@example.test',
      confirmedEmail: true,
    }),
    /may already/,
  );
  pass(
    'ambiguous SMTP outcomes stop for review instead of blind duplicate sends',
  );
  for (const type of ['SHIPPING_ONLY', 'PROCUREMENT']) {
    const id = 'QA_FEZ_LINK_' + crypto.randomUUID(),
      gid = crypto.randomUUID(),
      ref = 'DELIVERY-' + gid;
    if (type === 'SHIPPING_ONLY')
      await db.shipping_only.create({
        data: {
          pidShippingOnly: id,
          pidUser: 'QA_FEZ_CUSTOMER',
          shippingName: 'QA linked shipment',
          shippingTo: 'Nigeria',
          status: 'paid',
          trackingNumber: 'QA-INTERNATIONAL-UNCHANGED',
        },
      });
    else
      await db.orders.create({
        data: {
          pidOrder: id,
          pidUser: 'QA_FEZ_CUSTOMER',
          orderName: 'QA linked procurement',
          destinationCountry: 'Nigeria',
          status: 'ready-for-pickup',
          trackingNumber: 'QA-INTERNATIONAL-UNCHANGED',
        },
      });
    sourceFixtures.push({ type, id });
    generalFixtures.push(ref);
    await db.$executeRaw`INSERT INTO fez_deliveries(id,reference,relatedReference,createdBy,sourceType,sourceId) VALUES(${gid},${ref},${id},${actor},${type},${id})`;
    const c = carrier();
    if (type === 'SHIPPING_ONLY')
      await db.shipping_only.update({
        where: { pidShippingOnly: id },
        data: { status: 'product-arrived' },
      });
    else
      await db.orders.update({
        where: { pidOrder: id },
        data: { status: 'in-transit' },
      });
    await assert.rejects(quote(ref, c));
    assert.equal(c.creates(), 0);
    if (type === 'SHIPPING_ONLY')
      await db.shipping_only.update({
        where: { pidShippingOnly: id },
        data: { status: 'paid', shippingTo: 'United Kingdom' },
      });
    else
      await db.orders.update({
        where: { pidOrder: id },
        data: {
          status: 'ready-for-pickup',
          destinationCountry: 'United Kingdom',
        },
      });
    await assert.rejects(quote(ref, c));
    if (type === 'SHIPPING_ONLY')
      await db.shipping_only.update({
        where: { pidShippingOnly: id },
        data: { shippingTo: 'Nigeria' },
      });
    else
      await db.orders.update({
        where: { pidOrder: id },
        data: { destinationCountry: 'Nigeria' },
      });
    let j = await quote(ref, c);
    const read = await store.read(ref);
    assert.equal(read.source.id, id);
    assert.equal(read.source.ready, true);
    if (type === 'SHIPPING_ONLY')
      await db.shipping_only.update({
        where: { pidShippingOnly: id },
        data: { shippingName: 'QA changed order' },
      });
    else
      await db.orders.update({
        where: { pidOrder: id },
        data: { orderName: 'QA changed order' },
      });
    await assert.rejects(book(ref, j));
    assert.equal(c.creates(), 0);
    await store.change(ref, actor, true, { action: 'cancel', jobId: j });
    j = await quote(ref, c);
    pass(
      type.toLowerCase() +
        ' rejects unpaid/not-ready and non-Nigeria sources, and an edited source invalidates the reviewed quote before spending',
    );
    await book(ref, j);
    await processShopFezJobs(db, { source: env, client: c.client, jobId: j });
    c.status('Delivered');
    await db.$executeRaw`UPDATE shop_fez_jobs SET availableAt=NOW(3) WHERE id=${j}`;
    await processShopFezJobs(db, { source: env, client: c.client, jobId: j });
    const saved =
      type === 'SHIPPING_ONLY'
        ? await db.shipping_only.findUnique({ where: { pidShippingOnly: id } })
        : await db.orders.findUnique({ where: { pidOrder: id } });
    assert.equal(
      saved.status,
      type === 'SHIPPING_ONLY' ? 'product-delivered' : 'completed',
    );
    assert.equal(saved.trackingNumber, 'QA-INTERNATIONAL-UNCHANGED');
    assert.equal(c.creates(), 1);
    await assert.rejects(
      db.$executeRaw`INSERT INTO fez_deliveries(id,reference,createdBy,sourceType,sourceId) VALUES(${crypto.randomUUID()},${'DELIVERY-' + crypto.randomUUID()},${actor},${type},${id})`,
    );
    pass(
      type.toLowerCase() +
        ' links are verified and unique; confirmed local delivery completes the correct order without replacing international tracking',
    );
  }
  console.log(
    'PASS ' +
      assertions +
      ' local delivery checks. All carrier creation calls were simulated; no emails or real charges.',
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    for (const ref of generalFixtures) {
      await db.$executeRaw`DELETE n FROM shop_fez_notifications n JOIN shop_fez_jobs j ON j.id=n.jobId WHERE j.orderId=${ref}`;
      await db.$executeRaw`DELETE e FROM shop_fez_events e JOIN shop_fez_jobs j ON j.id=e.jobId WHERE j.orderId=${ref}`;
      await db.$executeRaw`DELETE FROM shop_fez_jobs WHERE orderId=${ref}`;
      await db.$executeRaw`DELETE FROM fez_deliveries WHERE reference=${ref}`;
    }
    for (const { ref, pid } of fixtures) {
      await db.$executeRaw`DELETE n FROM shop_fez_notifications n JOIN shop_fez_jobs j ON j.id=n.jobId WHERE j.orderId=${ref}`;
      await db.$executeRaw`DELETE r FROM admin_activity_results r JOIN admin_activity_requests a ON a.id=r.requestId WHERE a.targetId=${ref} AND a.actorId='system:fez'`;
      await db.$executeRaw`DELETE FROM admin_activity_requests WHERE targetId=${ref} AND actorId='system:fez'`;
      await db.$executeRaw`DELETE e FROM shop_fez_events e JOIN shop_fez_jobs j ON j.id=e.jobId WHERE j.orderId=${ref}`;
      await db.$executeRaw`DELETE FROM shop_fez_jobs WHERE orderId=${ref}`;
      await db.$executeRaw`DELETE i FROM shop_phone_imeis i JOIN shop_phone_devices d ON d.id=i.deviceId WHERE d.saleId=${ref}`;
      await db.$executeRaw`DELETE FROM shop_phone_devices WHERE saleId=${ref}`;
      await db.$executeRaw`DELETE FROM shop_phone_device_events WHERE saleId=${ref}`;
      await db.store_sales.delete({ where: { pidStore: ref } });
      await db.store.delete({ where: { pidProduct: pid } });
    }
    for (const { type, id } of sourceFixtures) {
      await db.$executeRaw`DELETE r FROM admin_activity_results r JOIN admin_activity_requests a ON a.id=r.requestId WHERE a.targetId=${id} AND a.actorId='system:fez'`;
      await db.$executeRaw`DELETE FROM admin_activity_requests WHERE targetId=${id} AND actorId='system:fez'`;
      if (type === 'SHIPPING_ONLY')
        await db.shipping_only.delete({ where: { pidShippingOnly: id } });
      else await db.orders.delete({ where: { pidOrder: id } });
    }
    await db.$disconnect();
  });
