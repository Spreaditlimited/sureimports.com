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
      URLSearchParams,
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
const document = { cookie: '', referrer: '' };
const window = { location: { hostname: 'www.sureimports.com', search: '' } };
const values = new Map();
const sessionStorage = {
  getItem: (key) => values.get(key) || null,
  setItem: (key, value) => values.set(key, value),
  removeItem: (key) => values.delete(key),
};
const consent = load('lib/marketing/optionalConsent.ts', {}, {}, { document, window });
const acquisition = load(
  'lib/training/acquisition.ts',
  { '@/lib/marketing/optionalConsent': consent },
  {},
  { document, window, sessionStorage },
);
const plain = (value) => JSON.parse(JSON.stringify(value));

test('server allows only bounded campaign labels and never accepts private URLs or tokens', () => {
  const raw = {
    utm_source: 'whatsapp',
    utm_medium: 'conversation',
    utm_campaign: 'china_import_training_2027',
    utm_content: 'owner@example.com',
    utm_term: 'x'.repeat(101),
    ad_id: '12345',
    pageUrl: 'https://evil.invalid?token=secret',
    fbclid: 'secret',
    token: 'secret',
    referrer: 'facebook',
  };
  assert.deepEqual(plain(acquisition.cleanTrainingSource(raw)), {
    utm_source: 'whatsapp',
    utm_medium: 'conversation',
    utm_campaign: 'china_import_training_2027',
    ad_id: '12345',
    referrer: 'facebook',
  });
  for (const cookie of ['consent=false']) {
    const saved = acquisition.trainingMeasurement(
      new Request('https://www.sureimports.com/api/training/register', {
        headers: { cookie },
      }),
      raw,
    );
    assert.equal(saved.source, null);
    assert.equal(saved.consent, 'DECLINED');
  }
});

test('campaign survives a direct visit/refresh and expires; rejection removes optional storage', () => {
  document.cookie = 'consent=true';
  document.referrer = 'https://l.facebook.com/?private=query';
  window.location.search =
    '?utm_source=fb&utm_medium=paid_social&utm_campaign=training&fbclid=private';
  const first = acquisition.captureTrainingSource();
  assert.equal(first.utm_source, 'fb');
  assert.equal(first.referrer, 'facebook');
  const at = JSON.parse(values.get('si:training:source:v1')).at;
  acquisition.captureTrainingSource();
  assert.equal(JSON.parse(values.get('si:training:source:v1')).at, at);
  window.location.search = '';
  document.referrer = 'https://www.sureimports.com/privacy-policy';
  assert.equal(acquisition.captureTrainingSource().utm_campaign, 'training');
  values.set(
    'si:training:source:v1',
    JSON.stringify({ source: first, at: Date.now() - 86400001 }),
  );
  assert.deepEqual(plain(acquisition.captureTrainingSource()), {});
  document.cookie = 'consent=false';
  assert.equal(acquisition.captureTrainingSource(), null);
  assert.equal(values.size, 0);
});

test('a tagged WhatsApp return is distinguishable from paid social without inventing click IDs', () => {
  document.cookie = 'consent=true';
  document.referrer = '';
  window.location.search =
    '?utm_source=whatsapp&utm_medium=conversation&utm_campaign=china_import_training_2027&utm_content=ad_chat_followup';
  const source = acquisition.captureTrainingSource();
  assert.equal(source.utm_source, 'whatsapp');
  assert.equal(source.utm_content, 'ad_chat_followup');
  assert.equal('fbc' in source, false);
});

test('source capture works with disabled storage and does not use it without consent', () => {
  const blocked = {
    getItem() {
      throw Error('blocked');
    },
    setItem() {
      throw Error('blocked');
    },
    removeItem() {
      throw Error('blocked');
    },
  };
  const m = load(
    'lib/training/acquisition.ts',
    { '@/lib/marketing/optionalConsent': consent },
    {},
    { document, window, sessionStorage: blocked },
  );
  document.cookie = 'consent=true';
  assert.equal(m.captureTrainingSource().utm_source, 'whatsapp');
  document.cookie = '';
  assert.equal(m.captureTrainingSource(), null);
});

test('fresh ad click wins over an old Meta cookie; no choice means no click storage', () => {
  const meta = load(
    'lib/marketing/facebookLeadMeta.ts',
    {
      './facebookEvents': { queueFacebookEvent() {} },
      './optionalConsent': consent,
    },
    {},
    { document, window, sessionStorage },
  );
  document.cookie =
    'consent=true; _fbc=fb.1.100.old_click; _fbp=fb.1.100.browser';
  window.location.search = '?fbclid=new_click';
  const result = meta.buildFacebookLeadMeta();
  assert.match(result.fbc, /^fb\.1\.\d+\.new_click$/);
  assert.equal(result.fbp, 'fb.1.100.browser');
  document.cookie = '';
  meta.captureFacebookAttribution();
  assert.equal(values.has('si:meta:attribution'), false);
  assert.equal(meta.buildFacebookLeadMeta().fbc, null);
  assert.equal(values.has('si:meta:attribution'), false);
});

test('registration defaults keep campaign data without recording a clicked acceptance', () => {
 const result = acquisition.trainingMeasurement(new Request('https://www.sureimports.com/api/training/register'), {utm_source:'fb',utm_medium:'paid_social'});
 assert.equal(result.consent,'DEFAULT'); assert.equal(result.source.utm_source,'fb');
 document.cookie=''; window.location.pathname='/register';
 try { assert.equal(consent.hasOptionalCookieConsent(),true); assert.ok(acquisition.captureTrainingSource()); document.cookie='consent=false'; assert.equal(consent.hasOptionalCookieConsent(),false); assert.equal(acquisition.captureTrainingSource(),null); }
 finally { window.location.pathname='/'; document.cookie=''; }
});
