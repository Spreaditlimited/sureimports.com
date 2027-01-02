const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
function load(file, modules) {
  const m = { exports: {} };
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(
    (name) => {
      if (name in modules) return modules[name];
      throw Error('Unexpected dependency ' + name);
    },
    m,
    m.exports,
  );
  return m.exports;
}
test('public registration count is global and return bookings do not inflate it', async () => {
  let query = '';
  const { trainingRegistrationCount } = load(
    'lib/training/registration-count.ts',
    {
      'server-only': {},
      'next/cache': { unstable_cache: (fn) => fn },
      '@/lib/prisma': {
        prisma: {
          $queryRaw: async (strings) => {
            query = strings.join('?');
            return [{ total: 735n }];
          },
        },
      },
      './policy': { PROGRAMME: 'china-import-training' },
    },
  );
  assert.equal(await trainingRegistrationCount(), 735);
  assert.match(query, /COUNT\(\*\).*training_registrations/s);
  assert(!/startsAt|training_rebookings/i.test(query));
});
test('rebooking API rejects bad origin and cannot reserve for a client-supplied registration ID', async () => {
  const calls = [];
  const route = load('app/api/training/rebook/route.ts', {
    '@/lib/security/local-origin.mjs': {
      sameRequestOrigin: (_url, origin) =>
        origin === 'https://www.sureimports.com',
    },
    '@/lib/auth/current-user': {
      currentUser: async () => ({ pidUser: 'SIGNED-IN-OWNER' }),
    },
    '@/lib/training/tokens': {
      registrationId: (t) => (t === 'valid-owner-link' ? 'LINK-OWNER' : null),
    },
    '@/lib/prisma': {
      prisma: { $queryRaw: async () => [{ id: 'SIGNED-IN-REGISTRATION' }] },
    },
    '@/lib/training/rebooking': {
      reserveNextTraining: async (input) => {
        calls.push(input);
        return {
          startsAt: new Date('2027-01-09T18:00:00Z'),
          alreadyReserved: false,
        };
      },
    },
  });
  const request = (body, origin = 'https://www.sureimports.com') =>
    new Request('https://www.sureimports.com/api/training/rebook', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  assert.equal(
    (await route.POST(request({}, 'https://untrusted.invalid'))).status,
    403,
  );
  assert.equal(calls.length, 0);
  assert.equal((await route.POST(request({ token: 'invalid' }))).status, 401);
  assert.equal(calls.length, 0);
  const response = await route.POST(
    request({
      id: 'SOMEONE-ELSE',
      previousStartsAt: '2027-01-02T18:00:00Z',
      consent: true,
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(calls[0].id, 'SIGNED-IN-REGISTRATION');
  assert.equal(calls[0].source, 'DASHBOARD');
  await route.POST(
    request({
      token: 'valid-owner-link',
      previousStartsAt: '2027-01-02T18:00:00Z',
      consent: true,
    }),
  );
  assert.equal(calls[1].id, 'LINK-OWNER');
  assert.equal(calls[1].source, 'JOINING_LINK');
});
