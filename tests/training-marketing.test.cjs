const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');

function load(file, modules = {}, env = {}, globals = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    {
      exports,
      Request,
      Response,
      URL,
      Date,
      Buffer,
      AbortSignal,
      setTimeout: (fn) => {
        fn();
      },
      console: { warn() {}, error() {}, info() {} },
      process: { env },
      require: (id) => {
        if (!(id in modules)) throw Error(`Unexpected module ${id}`);
        return modules[id];
      },
      ...globals,
    },
  );
  return exports;
}
const consent = load('lib/marketing/optionalConsent.ts');
const attribution = load('lib/marketing/registrationConversion.ts', {
  crypto,
  'next/server': {},
  '@/lib/facebookCapi': {},
});
const production = {
  NODE_ENV: 'production',
  NEXT_PUBLIC_FACEBOOK_PIXEL_ID: 'fixture-pixel',
  FACEBOOK_CAPI_ACCESS_TOKEN: 'fixture-token',
};
const request = (cookie = 'consent=true') =>
  new Request('https://www.sureimports.com/api/training/register', {
    headers: {
      cookie,
      'user-agent': 'fixture-browser',
      'x-forwarded-for': '192.0.2.1, 192.0.2.2',
    },
  });
function marketing(
  env = production,
  sender = async () => ({ events_received: 1 }),
  audit = {},
) {
  return load(
    'lib/training/marketing.ts',
    {
      'node:crypto': crypto,
      '@/lib/marketing/optionalConsent': consent,
      '@/lib/marketing/registrationConversion': attribution,
      '@/lib/facebookCapi': { sendFacebookLeadCapiEvent: sender },
      './measurement-store': {
        claimTrainingLead: async () => true,
        skipTrainingLead: async () => {},
        trainingLeadAttempt: async () => {},
        finishTrainingLead: async () => {},
        ...audit,
      },
    },
    env,
  );
}
test('a newly saved enrolment gets a stable opaque lead ID; repeats and blocked accounts get none', () => {
  const m = marketing();
  const row = { id: 'private-registration-id', queued: true };
  const id = m.trainingLeadEventId(request(), row);
  assert.match(id, /^training_[a-f0-9]{64}$/);
  assert.equal(id.includes(row.id), false);
  assert.equal(id, m.trainingLeadEventId(request(), row));
  assert.equal(
    m.trainingLeadEventId(request(), { ...row, queued: false }),
    null,
  );
  assert.equal(
    m.trainingLeadEventId(request(), { id: null, queued: false }),
    null,
  );
});

test('server preserves a fresh client click over an old cookie and rejects malformed attribution', () => {
  const req = request('consent=true; _fbc=fb.1.100.old_click; _fbp=broken');
  const data = attribution.registrationAttribution(req, {
    fbc: 'fb.1.200.new_click',
    fbp: 'fb.1.200.browser',
  });
  assert.equal(data.fbc, 'fb.1.200.new_click');
  assert.equal(data.fbp, 'fb.1.200.browser');
  assert.equal(
    attribution.registrationAttribution(req, { fbc: 'private@invalid' }).fbc,
    'fb.1.100.old_click',
  );
});
test('tracking honours explicit refusal and is disabled locally', async () => {
  const calls = [];
  const row = { id: 'fixture', queued: true };
  for (const env of [production, { ...production, NODE_ENV: 'development' }]) {
    const m = marketing(env, async (data) => calls.push(data));
    for (const cookie of ['consent=false']) {
      assert.equal(m.trainingLeadEventId(request(cookie), row), null);
      await m.deliverTrainingLead({
        request: request(cookie),
        registrationId: 'fixture',
        eventId: 'ignored',
        email: 'fixture@example.invalid',
        whatsapp: '+2348000000000',
      });
    }
    if (env.NODE_ENV === 'development') {
      assert.equal(m.trainingLeadEventId(request(), row), null);
      await m.deliverTrainingLead({
        request: request(),
        registrationId: 'fixture',
        eventId: 'ignored',
        email: 'fixture@example.invalid',
        whatsapp: '+2348000000000',
      });
    }
  }
  assert.equal(calls.length, 0);
});
test('browser/server ID matches; CAPI hashes contact data and strips private URLs', async () => {
  let payload;
  const capi = load(
    'lib/facebookCapi.ts',
    { crypto },
    {},
    {
      fetch: async (_url, options) => {
        payload = JSON.parse(options.body);
        return { ok: true, json: async () => ({ events_received: 1 }) };
      },
    },
  );
  const m = marketing(production, capi.sendFacebookLeadCapiEvent);
  const eventId = m.trainingLeadEventId(request(), {
    id: 'fixture',
    queued: true,
  });
  await m.deliverTrainingLead({
    request: request(),
    registrationId: 'fixture',
    eventId,
    email: 'fixture@example.invalid',
    whatsapp: '+2348000000000',
    attribution: {
      pageUrl: 'https://evil.invalid/?token=private',
      fbp: 'fb.1.123456.98765',
      fbc: 'invalid',
    },
  });
  const event = payload.data[0];
  assert.equal(event.event_id, eventId);
  assert.equal(event.event_name, 'Lead');
  assert.equal(event.event_source_url, 'https://www.sureimports.com/register');
  assert.equal(event.custom_data.content_category, 'training');
  assert.equal(
    event.user_data.em,
    crypto.createHash('sha256').update('fixture@example.invalid').digest('hex'),
  );
  assert.equal(
    event.user_data.ph,
    crypto.createHash('sha256').update('2348000000000').digest('hex'),
  );
  assert.equal(event.user_data.fbp, 'fb.1.123456.98765');
  assert.equal(event.user_data.fbc, undefined);
  assert.equal(
    JSON.stringify(payload).includes('fixture@example.invalid'),
    false,
  );
  assert.equal(JSON.stringify(payload).includes('private'), false);
});
test('missing configuration or provider failure does not reject registration processing', async () => {
  const input = {
    request: request(),
    registrationId: 'fixture',
    eventId: 'fixture',
    email: 'fixture@example.invalid',
    whatsapp: '+2348000000000',
  };
  let calls = 0;
  await marketing({ NODE_ENV: 'production' }, async () => {
    calls++;
  }).deliverTrainingLead(input);
  assert.equal(calls, 0);
  await assert.doesNotReject(
    marketing(production, async () => {
      throw Error('Provider unavailable');
    }).deliverTrainingLead(input),
  );
});

test('HTTP handler only returns/tracks a conversion after a new registration commits', async () => {
  for (const result of [
    { id: 'fixture', queued: true },
    { id: 'fixture', queued: false },
    { id: null, queued: false },
    'failure',
  ]) {
    const callbacks = [];
    const calls = [];
    const m = marketing(production, async (data) => calls.push(data));
    const route = load(
      'app/api/training/register/route.ts',
      {
        '@/lib/training/invitation-policy': {
          INVITE_COOKIE: 'si_training_invite',
          inviteFromCookie: () => null,
        },
        '@/lib/training/invitations': { invitationsEnabled: async () => false },
        'next/server': { after: (fn) => callbacks.push(fn) },
        '@/lib/security/publicFormGuard': { guardPublicForm: async () => null },
        '@/lib/affiliate/attribution': {
          resolveAffiliateReference: async () => undefined,
        },
        '@/lib/training/policy': {
          CAPTCHA_ACTION: 'training_registration',
          registrationInput: (body) => body,
        },
        '@/lib/training/store': {
          enrol: async () => {
            if (result === 'failure') throw Error('DB failed');
            return result;
          },
        },
        '@/lib/training/delivery': { deliverTrainingEmails: async () => {} },
        '@/lib/training/acquisition': {
          trainingMeasurement: (req, raw) => ({
            consent: 'ACCEPTED',
            source: raw,
          }),
        },
        '@/lib/training/tokens': { trainingToken: () => 'fixture' },
        '@/lib/training/marketing': m,
      },
      production,
    );
    const req = new Request(request(), {
      method: 'POST',
      headers: { cookie: 'consent=true', 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Fixture User',
        email: 'fixture@example.invalid',
        whatsapp: '+2348000000000',
        reminders: true,
      }),
    });
    const response = await route.POST(req);
    const body = await response.json();
    if (result === 'failure') {
      assert.equal(response.status, 503);
      assert.equal(callbacks.length, 0);
    } else {
      assert.equal(response.status, 200);
      assert.equal(Boolean(body.leadEventId), result.queued);
      await Promise.all(callbacks.map((fn) => fn()));
      assert.equal(calls.length, result.queued ? 1 : 0);
      if (result.queued) assert.equal(calls[0].eventId, body.leadEventId);
    }
  }
});

test('Meta acknowledgment is persisted with matching flags and a safe provider receipt', async () => {
  const writes = [];
  const m = marketing(
    production,
    async () => ({ events_received: 1, fbtrace_id: 'safe_trace' }),
    {
      claimTrainingLead: async (data) => {
        writes.push(data);
        return true;
      },
      finishTrainingLead: async (id, result) => writes.push({ id, ...result }),
    },
  );
  await m.deliverTrainingLead({
    request: request(),
    registrationId: 'fixture',
    eventId: 'training_fixture',
    email: 'fixture@example.invalid',
    whatsapp: '+2348000000000',
    attribution: { fbc: 'fb.1.123456.test_click' },
  });
  assert.equal(writes[0].hasFbc, true);
  assert.equal(writes[0].hasFbp, false);
  assert.equal(writes[1].received, 1);
  assert.equal(writes[1].trace, 'safe_trace');
  assert.equal(
    JSON.stringify(writes).includes('fixture@example.invalid'),
    false,
  );
  assert.equal(JSON.stringify(writes).includes('test_click'), false);
});

test('transient errors retry the same event ID and time; permanent errors stop immediately', async () => {
  for (const status of [429, 503, 400]) {
    const sends = [],
      writes = [];
    const m = marketing(
      production,
      async (data) => {
        sends.push(data);
        throw Object.assign(Error('Provider echoes secret'), {
          status,
          providerCode: 100,
        });
      },
      { finishTrainingLead: async (_id, result) => writes.push(result) },
    );
    await m.deliverTrainingLead({
      request: request(),
      registrationId: 'fixture',
      eventId: 'training_fixture',
      email: 'fixture@example.invalid',
      whatsapp: '+2348000000000',
    });
    assert.equal(sends.length, status === 400 ? 1 : 3);
    assert.equal(new Set(sends.map((x) => x.eventId)).size, 1);
    assert.equal(new Set(sends.map((x) => x.eventTime)).size, 1);
    assert.match(writes[0].error, new RegExp(`HTTP_${status}_META_100`));
    assert.equal(JSON.stringify(writes).includes('secret'), false);
  }
});

test('an acknowledged event is never resent when its receipt write fails', async () => {
  let sends = 0;
  const m = marketing(
    production,
    async () => {
      sends++;
      return { events_received: 1 };
    },
    {
      finishTrainingLead: async () => {
        throw Error('DB unavailable');
      },
    },
  );
  await assert.doesNotReject(
    m.deliverTrainingLead({
      request: request(),
      registrationId: 'fixture',
      eventId: 'training_fixture',
      email: 'fixture@example.invalid',
      whatsapp: '+2348000000000',
    }),
  );
  assert.equal(sends, 1);
});

test('a duplicate delivery claim cannot send; missing configuration and local runs record skip reasons', async () => {
  let sends = 0;
  const skipped = [];
  const data = {
    request: request(),
    registrationId: 'fixture',
    eventId: 'training_fixture',
    email: 'fixture@example.invalid',
    whatsapp: '+2348000000000',
  };
  await marketing(
    production,
    async () => {
      sends++;
    },
    { claimTrainingLead: async () => false },
  ).deliverTrainingLead(data);
  await marketing({ NODE_ENV: 'production' }, undefined, {
    skipTrainingLead: async (_id, reason) => skipped.push(reason),
  }).deliverTrainingLead(data);
  await marketing({ ...production, NODE_ENV: 'development' }, undefined, {
    skipTrainingLead: async (_id, reason) => skipped.push(reason),
  }).deliverTrainingLead(data);
  assert.equal(sends, 0);
  assert.deepEqual(skipped, ['NOT_CONFIGURED', 'NON_PRODUCTION']);
});

test('new training registrations send a deduplicated lead by default in production',async()=>{
 const sent=[]; const m=marketing(production,async data=>{sent.push(data);return {events_received:1};});
 const req=request(''); const row={id:'default-fixture',queued:true}; const eventId=m.trainingLeadEventId(req,row);
 assert.match(eventId,/^training_[a-f0-9]{64}$/);
 await m.deliverTrainingLead({request:req,registrationId:row.id,eventId,email:'fixture@example.invalid',whatsapp:'+2348000000000'});
 assert.equal(sent.length,1);assert.equal(sent[0].eventId,eventId);
 assert.equal(marketing({...production,NODE_ENV:'development'}).trainingLeadEventId(req,row),null);
});
