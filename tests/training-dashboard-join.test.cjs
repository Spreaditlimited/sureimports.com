const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(file, modules, extra = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      Date,
      URLSearchParams,
      Request,
      Response,
      process: { env: { NODE_ENV: 'test' } },
      ...extra,
      require: (id) => {
        if (!(id in modules)) throw Error(id);
        return modules[id];
      },
    },
  );
  return exports;
}
const { default: Join } = load('components/training/TrainingZoomJoin.tsx', {
  react: React,
  'react/jsx-runtime': require('react/jsx-runtime'),
  'lucide-react': { Video: () => null },
  '@/components/ui/button': {
    Button: (props) => React.createElement('button', props),
  },
});
const start = Date.parse('2027-01-02T18:00:00Z');
test('dashboard Zoom form posts directly to the protected join endpoint in a new tab', () => {
  const html = renderToStaticMarkup(
    React.createElement(Join, {
      token: 'fixture',
      startsAt: start,
      initialNow: start,
    }),
  );
  assert(html.includes('action="/api/training/join"'));
  assert(html.includes('method="post"'));
  assert(html.includes('target="_blank"'));
  assert(html.includes('rel="noopener"'));
  assert(!html.includes('noreferrer'));
  const booking = fs.readFileSync('app/(home)/register/booking/page.tsx', 'utf8');
  assert(booking.includes("referrer: 'strict-origin-when-cross-origin'"));
  assert(html.includes('name="token" value="fixture"'));
  assert(!html.includes('disabled'));
  assert(!html.includes('/register/booking'));
});
test('Zoom opens at exactly 6:45pm WAT and closes when the session ends', () => {
  for (const [now, disabled] of [
    [start - 900001, true],
    [start - 900000, false],
    [start + 3599999, false],
    [start + 3600000, true],
  ]) {
    const html = renderToStaticMarkup(
      React.createElement(Join, {
        token: 'fixture',
        startsAt: start,
        initialNow: now,
      }),
    );
    assert.equal(html.includes('disabled=""'), disabled);
  }
});
test('server still denies early, ended and cancelled joins even if a client enables its button', async () => {
  let now = start,
    updates = 0;
  let registration = {
    id: 'fixture',
    startsAt: new Date(start),
    status: 'REGISTERED',
    sessionStatus: 'OPEN',
  };
  const { POST } = load(
    'app/api/training/join/route.ts',
    {
      '@/lib/security/local-origin.mjs': {
        sameRequestOrigin: (url, origin) => new URL(url).origin === origin,
      },
      '@/lib/training/tokens': {
        registrationId: (token) => (token === 'fixture' ? token : null),
      },
      '@/lib/training/store': {
        findRegistration: async () => registration,
        programme: async () => ({
          zoomVerifiedAt: new Date(),
          zoomMeetingId: 'fixture',
          zoomJoinUrl: 'https://zoom.us/j/00000000000',
        }),
      },
      '@/lib/training/zoom-policy': { validTrainingZoomUrl: () => true },
      '@/lib/training/whatsapp-events': {
        recordTrainingWhatsAppInteraction: async () => {
          throw Error(
            'A normal dashboard join has no WhatsApp notice to attribute.',
          );
        },
      },
      '@/lib/prisma': {
        prisma: {
          $executeRaw: async () => {
            updates++;
          },
        },
      },
    },
    {
      Date: class extends Date {
        static now() {
          return now;
        }
      },
    },
  );
  const request = (token = 'fixture', origin = 'https://www.sureimports.com') =>
    new Request('https://www.sureimports.com/api/training/join', {
      method: 'POST',
      headers: { origin },
      body: new URLSearchParams({ token }),
    });
  for (now of [start - 900001, start + 3600000])
    assert.equal((await POST(request())).status, 403);
  now = start - 900000;
  const joined = await POST(request());
  assert.equal(joined.status, 303);
  assert.equal(joined.headers.get('location'), 'https://zoom.us/j/00000000000');
  assert.equal(updates, 1);
  assert.equal((await POST(request('wrong'))).status, 403);
  assert.equal(
    (await POST(request('fixture', 'https://other.example'))).status,
    403,
  );
  registration = { ...registration, sessionStatus: 'CANCELLED' };
  assert.equal((await POST(request())).status, 403);
  assert.equal(updates, 1);
});
