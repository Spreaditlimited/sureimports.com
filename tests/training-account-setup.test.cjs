const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

function setupRoute(options = {}) {
  let row = {
    pidUser: 'TRAINING-PREVIEW',
    cidStatus: 'original-emailed-token',
    loginKey: 'training_account_setup',
    userStatus: 'AL1',
    loginStamp: '2020-01-01T00:00:00.000Z',
    userEmail: 'preview@example.invalid',
    ...options,
  };
  const users = {
    async findUnique({ where }) {
      return row &&
        row.pidUser === where.pidUser &&
        row.cidStatus === where.cidStatus
        ? { ...row }
        : null;
    },
    async updateMany({ where, data }) {
      if (
        !row ||
        row.pidUser !== where.pidUser ||
        row.cidStatus !== where.cidStatus ||
        (where.loginKey && row.loginKey !== where.loginKey) ||
        (where.userStatus && row.userStatus !== where.userStatus) ||
        (where.loginStamp && !(row.loginStamp > where.loginStamp.gt))
      )
        return { count: 0 };
      row = { ...row, ...data };
      return { count: 1 };
    },
  };
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync('app/api/auth/password-reset-link/route.ts', 'utf8'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    },
  ).outputText;
  new Function('exports', 'require', code)(exports, (id) => {
    if (id === '@/lib/prisma') return { prisma: { users } };
    if (id === 'next/server')
      return {
        NextResponse: { json: (body, init) => Response.json(body, init) },
      };
    if (id === 'bcryptjs') return require('bcryptjs');
    if (id === '@/lib/email/xMail')
      return async () => {
        throw Error('No email should be sent in these tests');
      };
    return {};
  });
  const request = () =>
    exports.POST(
      new Request('http://localhost/api/auth/password-reset-link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          pidUser: 'TRAINING-PREVIEW',
          resetCode: 'original-emailed-token',
          password: 'Preview-password-only!',
          confirmPassword: 'Preview-password-only!',
        }),
      }),
    );
  return { request, row: () => row };
}

test('previously emailed training setup works after its old deadline and is consumed once', async () => {
  const fixture = setupRoute();
  assert.equal((await fixture.request()).status, 200);
  assert.equal(fixture.row().cidStatus, null);
  assert.equal(fixture.row().loginKey, null);
  assert.equal(fixture.row().userCid, 'VERIFIED');
  assert.notEqual((await fixture.request()).status, 200);
});
test('new training setup with no deadline succeeds; concurrent use has only one winner', async () => {
  const fixture = setupRoute({ loginStamp: null });
  const responses = await Promise.all([fixture.request(), fixture.request()]);
  assert.equal(responses.filter((r) => r.status === 200).length, 1);
});
test('shipping setup and ordinary password reset still reject expired links', async () => {
  for (const loginKey of [
    'shipping_only:preview',
    'password_reset',
    'report_account_setup',
  ]) {
    const fixture = setupRoute({ loginKey });
    assert.notEqual((await fixture.request()).status, 200, loginKey);
    assert.equal(fixture.row().cidStatus, 'original-emailed-token');
  }
});
test('inactive accounts cannot use training setup', async () => {
  const fixture = setupRoute({ userStatus: 'DISABLED' });
  assert.notEqual((await fixture.request()).status, 200);
  assert.equal(fixture.row().cidStatus, 'original-emailed-token');
});
test('confirmation includes the original setup code regardless of its old deadline', () => {
  const original = process.env.TRAINING_TOKEN_SECRET;
  process.env.TRAINING_TOKEN_SECRET = 'test-only-training-email-token-secret';
  try {
    const load = require('./warehouse/retention-loader.cjs');
    const { trainingEmail } = load('lib/training/email.ts');
    for (const loginStamp of [null, '2020-01-01T00:00:00.000Z']) {
      const mail = trainingEmail(
        {
          id: 'preview',
          pidUser: 'preview',
          email: 'preview@example.invalid',
          fullName: 'Preview',
          startsAt: new Date('2027-01-02T18:00:00Z'),
          status: 'REGISTERED',
          sessionStatus: 'OPEN',
          setupAccount: true,
        },
        'CONFIRMATION',
        {
          loginKey: 'training_account_setup',
          cidStatus: 'original-emailed-token',
          loginStamp,
        },
      );
      assert(mail.html.includes('resetCode=original-emailed-token'));
      assert(mail.html.includes('stays active until you use it'));
      assert(!mail.html.includes('48 hours'));
    }
  } finally {
    if (original === undefined) delete process.env.TRAINING_TOKEN_SECRET;
    else process.env.TRAINING_TOKEN_SECRET = original;
  }
});
