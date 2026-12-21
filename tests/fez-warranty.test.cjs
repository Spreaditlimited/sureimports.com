const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const ts = require('typescript');
const { createHmac } = require('node:crypto');
function load(file) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  vm.runInNewContext(code, {
    exports,
    require: (id) =>
      id.startsWith('.')
        ? load(path.resolve(path.dirname(file), id + '.ts'))
        : require(id),
    AbortSignal,
    Response,
    Buffer,
    process: { env: {} },
    Date,
    URL,
  });
  return exports;
}
const config = load('lib/fez/config.ts');
const protocol = load('lib/fez/protocol.ts');
test('delivery emails use branded tracking links, escape customer input and distinguish out-for-delivery from transit', () => {
  const { deliveryEmail, deliveryNoticeStatus } = load(
    'lib/fez/delivery-email-template.ts',
  );
  const input = {
    id: 'synthetic-notice',
    to: 'customer@example.test',
    name: '<img src=x onerror=alert(1)>',
    trackingId: 'SYNTHETIC-FEZ-1',
    carrierStatus: 'OUT_FOR_DELIVERY',
    kind: 'STATUS',
  };
  const mail = deliveryEmail(input);
  assert(mail.html.includes('sureimports-standard-email-template'));
  assert(
    mail.html.includes(
      'https://www.sureimports.com/track/local/SYNTHETIC-FEZ-1',
    ),
  );
  assert(mail.html.includes('contact-us#contact-options'));
  assert(!mail.html.includes('<img src=x'));
  assert(mail.subject.includes('out for delivery'));
  assert(mail.text.includes('Out for delivery'));
  assert.equal(deliveryNoticeStatus('out-for-delivery'), 'OUT_FOR_DELIVERY');
  assert.equal(mail.messageId, deliveryEmail(input).messageId);
  assert.throws(() =>
    deliveryEmail({ ...input, carrierStatus: 'Not Delivered' }),
  );
});

test('Fez setup is sandbox-only and disabled by default; readiness reveals no secrets', () => {
  const readiness = config.fezReadiness({});
  assert.equal(readiness.environment, 'sandbox');
  assert.equal(readiness.bookingEnabled, false);
  assert.equal(readiness.webhookEnabled, false);
  assert.equal(readiness.bookingConfigurationReady, false);
  assert.equal(readiness.missingCredentials.length, 3);
  const env = Object.fromEntries(
    [...config.fezCredentialKeys, ...config.fezHubKeys].map((k) => [
      k,
      'private-test-value',
    ]),
  );
  assert.equal(config.fezReadiness(env).bookingConfigurationReady, false);
  assert.equal(
    config.fezReadiness({ ...env, WARRANTY_FEZ_BOOKING_ENABLED: '1' })
      .bookingConfigurationReady,
    true,
  );
  assert.ok(
    !JSON.stringify(config.fezReadiness(env)).includes('private-test-value'),
  );
});

test('Fez rejects credentials being sent to a wrong host or environment', () => {
  for (const FEZ_BASE_URL of [
    'http://localhost/v1',
    'https://api.fezdelivery.co.evil.example/v1',
    'https://api.fezdelivery.co/v1',
  ])
    assert.throws(() => config.fezConfiguration({ FEZ_BASE_URL }));
  assert.equal(
    config.fezConfiguration({
      FEZ_ENVIRONMENT: 'production',
      FEZ_BASE_URL: 'https://api.fezdelivery.co/v1/',
    }).environment,
    'production',
  );
  assert.throws(() =>
    config.fezConfiguration({ WARRANTY_FEZ_BOOKING_ENABLED: 'false' }),
  );
  assert.throws(() => config.fezConfiguration({ FEZ_ENVIRONMENT: 'live' }));
});
const customer = {
  name: 'Synthetic customer',
  phone: '08000000000',
  email: 'customer@example.test',
  address: '10 Test Street',
  city: 'Enugu',
  state: 'Enugu',
};
const hub = {
  name: 'Synthetic returns team',
  phone: '08000000001',
  email: 'hub@example.test',
  address: '20 Test Road',
  city: 'Ikeja',
  state: 'Lagos',
};
const shipment = {
  leg: 'PICKUP',
  reference: 'SYNTHETIC-WARRANTY-UNIT-1-PICKUP',
  kind: 'phone',
  customer,
  hub,
  billableWeightKg: 1,
  declaredValueMinor: 25000001,
};

test('warranty pickup explicitly collects from customer and delivers to the returns hub', () => {
  const [p] = protocol.fezShipmentPayload(shipment);
  assert.equal(p.pickUpState, 'Enugu');
  assert.match(p.pickUpAddress, /10 Test Street, Enugu/);
  assert.equal(p.senderPhone, customer.phone);
  assert.equal(p.thirdparty, 'true');
  assert.equal(p.recipientState, 'Lagos');
  assert.equal(p.recipientPhone, hub.phone);
  assert.equal(p.valueOfItem, '250000.01');
  assert.equal(p.waybillNumber, shipment.reference);
  assert.equal(p.isItemCod, false);
});

test('redelivery reverses addresses; unknown weight/value or incomplete contact blocks booking', () => {
  const [p] = protocol.fezShipmentPayload({
    ...shipment,
    leg: 'REDELIVERY',
    kind: 'laptop',
    reference: 'SYNTHETIC-WARRANTY-UNIT-1-REDELIVERY',
    billableWeightKg: 3,
  });
  assert.equal(p.pickUpState, 'Lagos');
  assert.equal(p.senderPhone, hub.phone);
  assert.equal(p.recipientState, 'Enugu');
  assert.equal(p.recipientPhone, customer.phone);
  for (const billableWeightKg of [0, 1.2, NaN])
    assert.throws(() =>
      protocol.fezShipmentPayload({ ...shipment, billableWeightKg }),
    );
  for (const declaredValueMinor of [0, 100.5, Infinity])
    assert.throws(() =>
      protocol.fezShipmentPayload({ ...shipment, declaredValueMinor }),
    );
  assert.throws(() =>
    protocol.fezShipmentPayload({
      ...shipment,
      customer: { ...customer, state: '' },
    }),
  );
});

test('failed or unknown delivery statuses cannot be mistaken for delivered', () => {
  assert.equal(protocol.fezShipmentStatus('Delivered'), 'DELIVERED');
  assert.equal(protocol.fezShipmentStatus('Undelivered'), 'FAILED');
  assert.equal(protocol.fezShipmentStatus('Delivery Failed'), 'FAILED');
  assert.equal(protocol.fezShipmentStatus('Pending Pick-Up'), 'SCHEDULED');
  assert.equal(protocol.fezShipmentStatus('Not Delivered'), null);
  assert.equal(protocol.fezShipmentStatus('constructor'), null);
  assert.equal(protocol.fezShipmentStatus('__proto__'), null);
  assert.equal(protocol.fezShipmentStatus('Returned'), 'RETURNED');
  assert.equal(protocol.fezShipmentStatus('new provider status'), null);
});

test('webhook signature validation fails closed and rejects stale, tampered and conflicting callbacks', () => {
  const secret = 'synthetic-signing-secret',
    timestamp = '1800000000',
    nowMs = 1800000000000;
  const payload = { orderNumber: 'SYNTHETIC-FEZ-1', status: 'Delivered' };
  const signature = createHmac('sha256', secret)
    .update(payload.orderNumber + payload.status + timestamp)
    .digest('hex');
  const input = { secret, timestamp, nowMs, signature, payload };
  assert.equal(protocol.verifyFezWebhook(input).status, 'DELIVERED');
  assert.equal(
    protocol.verifyFezWebhook({
      ...input,
      payload: {
        orderNumber: payload.orderNumber,
        orderStatus: payload.status,
      },
    }).status,
    'DELIVERED',
  );
  for (const change of [
    { secret: '' },
    { secret: ' ' },
    { signature: null },
    { signature: 'a'.repeat(64) },
    { timestamp: null },
    { nowMs: nowMs + 301000 },
    { nowMs: nowMs - 301000 },
    { payload: { ...payload, status: 'Cancelled' } },
    { payload: { ...payload, orderStatus: 'Returned' } },
  ])
    assert.equal(protocol.verifyFezWebhook({ ...input, ...change }), null);
});

const { createFezClient } = load('lib/fez/client.ts');
const credentials = {
  FEZ_ENVIRONMENT: 'production',
  FEZ_BASE_URL: 'https://api.fezdelivery.co/v1',
  FEZ_USER_ID: 'synthetic',
  FEZ_PASSWORD: 'synthetic',
  FEZ_ORG_SECRET_KEY: 'synthetic-org-key',
};
const authentication = {
  status: 'Success',
  authDetails: { authToken: 'synthetic-token' },
  orgDetails: { 'secret-key': 'synthetic-org-key' },
};
test('disabled carrier creation cannot make even an authentication request', async () => {
  let calls = 0;
  const client = createFezClient(
    { ...credentials, WARRANTY_FEZ_BOOKING_ENABLED: '0' },
    async () => {
      calls++;
      throw Error('No request permitted');
    },
  );
  await assert.rejects(
    client.create(protocol.fezShipmentPayload(shipment)),
    (e) => e.code === 'FEZ_LIVE_BOOKING_DISABLED',
  );
  assert.equal(calls, 0);
});
test('carrier client uses authoritative decimal totals and matches the exact client reference', async () => {
  const calls = [];
  const client = createFezClient(
    { ...credentials, WARRANTY_FEZ_BOOKING_ENABLED: '1' },
    async (url, init) => {
      calls.push({ url, body: init.body });
      if (url.endsWith('/user/authenticate'))
        return Response.json(authentication);
      if (url.endsWith('/order/cost'))
        return Response.json({ status: 'Success', totalCost: '2951.16' });
      if (url.endsWith('/order'))
        return Response.json({
          status: 'Success',
          orderNos: { [shipment.reference]: 'SYNTHETIC-FEZ-1' },
        });
      throw Error('Unexpected API path');
    },
  );
  assert.equal((await client.checkConnection()).authenticated, true);
  assert.equal(
    (await client.quote({ fromState: 'Enugu', toState: 'Lagos', weightKg: 1 }))
      .totalMinor,
    295116,
  );
  assert.equal(
    (await client.create(protocol.fezShipmentPayload(shipment))).trackingId,
    'SYNTHETIC-FEZ-1',
  );
  assert.equal(
    calls.filter((c) => c.url.endsWith('/user/authenticate')).length,
    1,
  );
});
test('ambiguous carrier server errors are reported as uncertain without logging payloads', async () => {
  const client = createFezClient(
    { ...credentials, WARRANTY_FEZ_BOOKING_ENABLED: '1' },
    async (url) =>
      url.endsWith('/user/authenticate')
        ? Response.json(authentication)
        : Response.json(
            { error: 'synthetic provider internals' },
            { status: 500 },
          ),
  );
  await assert.rejects(
    client.create(protocol.fezShipmentPayload(shipment)),
    (e) =>
      e.uncertain === true &&
      !e.message.includes('synthetic provider internals'),
  );
});
test('tracking reads the actual Fez order envelope and rejects a mismatched tracking reference', async () => {
  let id = 'SYNTHETIC-FEZ-1';
  const client = createFezClient(credentials, async (url) =>
    url.endsWith('/user/authenticate')
      ? Response.json(authentication)
      : Response.json({
          status: 'Success',
          order: {
            orderNo: id,
            orderStatus: 'Pending Pick-Up',
            recipientName: 'PRIVATE NAME',
            recipientAddress: 'PRIVATE ADDRESS',
          },
          history: [],
        }),
  );
  const result = await client.track(id);
  assert.equal(result.rawStatus, 'Pending Pick-Up');
  assert.equal(result.trackingId, id);
  assert(!JSON.stringify(result).includes('PRIVATE'));
  id = 'WRONG-SHIPMENT';
  await assert.rejects(
    client.track('SYNTHETIC-FEZ-1'),
    (e) => e.code === 'FEZ_TRACKING_REFERENCE_MISMATCH',
  );
});
test('public local tracking exposes only progress and never parcel, contact, value or proof-of-delivery fields', () => {
  const { localTrackingSummary } = load('lib/fez/public-tracking.ts');
  const row = {
    trackingId: 'SYNTHETIC-FEZ-1',
    providerStatus: 'Delivered',
    lastCheckedAt: new Date(),
    updatedAt: new Date(),
    input: {
      recipient: {
        name: 'PRIVATE NAME',
        phone: 'PRIVATE PHONE',
        address: 'PRIVATE ADDRESS',
      },
    },
    payload: {},
    valueMinor: 15000000,
    proofOfDelivery: 'PRIVATE PROOF',
  };
  const result = localTrackingSummary(row);
  assert.equal(result.currentStatus, 'DELIVERED');
  assert.equal(result.stages[3].state, 'current');
  const publicJson = JSON.stringify(result);
  for (const secret of [
    'PRIVATE',
    'recipient',
    'address',
    'valueMinor',
    'proofOfDelivery',
    'payload',
  ])
    assert(!publicJson.includes(secret));
  const failed = localTrackingSummary({
    ...row,
    providerStatus: 'Undelivered',
  });
  assert.equal(failed.needsAttention, true);
  assert.equal(failed.stages.length, 0);
  assert.equal(
    localTrackingSummary({ ...row, providerStatus: 'Private unknown text' })
      .currentStatusLabel,
    'Awaiting carrier update',
  );
});

test('general delivery and warranty creation switches are independent and fail before network access', async () => {
  const { createFezClient } = load('lib/fez/client.ts');
  let calls = 0;
  const transport = async () => {
    calls++;
    throw Error('No network expected');
  };
  const common = {
    FEZ_USER_ID: 'synthetic',
    FEZ_PASSWORD: 'synthetic',
    FEZ_ORG_SECRET_KEY: 'synthetic',
  };
  const deliveryOff = createFezClient(
    {
      ...common,
      WARRANTY_FEZ_BOOKING_ENABLED: '1',
      FEZ_DELIVERIES_ENABLED: '1',
      FEZ_DELIVERY_BOOKING_ENABLED: '0',
    },
    transport,
    'shop',
  );
  await assert.rejects(
    deliveryOff.create([{ uniqueID: 'QA-DELIVERY' }]),
    (e) => e.code === 'FEZ_LIVE_BOOKING_DISABLED',
  );
  const warrantyOff = createFezClient(
    {
      ...common,
      WARRANTY_FEZ_BOOKING_ENABLED: '0',
      FEZ_DELIVERIES_ENABLED: '1',
      FEZ_DELIVERY_BOOKING_ENABLED: '1',
    },
    transport,
  );
  await assert.rejects(
    warrantyOff.create([{ uniqueID: 'QA-WARRANTY' }]),
    (e) => e.code === 'FEZ_LIVE_BOOKING_DISABLED',
  );
  assert.equal(calls, 0);
  assert.throws(() =>
    config.fezConfiguration({ FEZ_DELIVERY_BOOKING_ENABLED: 'false' }),
  );
});
