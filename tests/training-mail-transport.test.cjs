const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const crypto = require('node:crypto');
function load(send, env = {}) {
  const exports = {};
  const modules = {
    'node:crypto': crypto,
    '@/lib/prisma': {},
    '@/lib/training/prisma': {},
    './invitations': {},
    './email': {},
    './store': {},
    '@/lib/brevo-transport.mjs': {
      brevoFetch: send,
      isBrevoRelayConfigured: () => true,
    },
  };
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync('lib/training/delivery.ts', 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    {
      exports,
      Buffer,
      process: { env },
      require: (id) => {
        if (!(id in modules)) throw Error('Unexpected module ' + id);
        return modules[id];
      },
    },
  );
  return exports.sendTrainingEmail;
}
const mail = {
  to: 'training-fixture@example.invalid',
  subject: 'Training fixture',
  html: '<p>Fixture</p>',
  calendar: 'BEGIN:VCALENDAR\r\nEND:VCALENDAR',
};
test('training mail uses its own relay with the approved sender and calendar attachment', async () => {
  let payload;
  const send = load(async (path, options) => {
    assert.equal(path, '/smtp/email');
    payload = JSON.parse(options.body);
    return Response.json({ messageId: 'fixture-provider-id' });
  });
  assert.equal(await send(mail, 'fixture-notice'), 'fixture-provider-id');
  assert.equal(payload.sender.email, 'insights@sureimports.com');
  assert.equal(payload.to[0].email, mail.to);
  assert.equal(payload.headers['X-Mailin-custom'], 'training:fixture-notice');
  assert.equal(
    Buffer.from(payload.attachment[0].content, 'base64').toString(),
    mail.calendar,
  );
});
test('relay scope rejection retains safe diagnostic details and is not automatically retried', async () => {
  const send = load(async () =>
    Response.json(
      {
        code: 'client_scope_denied',
        message: 'Private details must not enter the error',
      },
      {
        status: 403,
        headers: { 'x-brevo-relay-request-id': 'fixture-request' },
      },
    ),
  );
  await assert.rejects(send(mail, 'fixture-notice'), (e) => {
    assert.equal(e.message, 'EMAIL_REJECTED');
    assert.equal(e.retryable, false);
    assert.equal(e.providerStatus, 403);
    assert.equal(e.providerCode, 'client_scope_denied');
    assert.equal(e.relayRequestId, 'fixture-request');
    assert.equal(JSON.stringify(e).includes('Private'), false);
    return true;
  });
});
test('transient provider rejections can retry; uncertain acknowledgements stay uncertain', async () => {
  await assert.rejects(
    load(async () => Response.json({ code: 'rate_limit' }, { status: 429 }))(
      mail,
      'fixture',
    ),
    (e) => e.message === 'EMAIL_REJECTED' && e.retryable === true,
  );
  await assert.rejects(
    load(async () => Response.json({}))(mail, 'fixture'),
    /EMAIL_OUTCOME_UNCONFIRMED/,
  );
  await assert.rejects(
    load(async () => {
      throw Error('Network acknowledgement lost');
    })(mail, 'fixture'),
    /Network acknowledgement lost/,
  );
});
