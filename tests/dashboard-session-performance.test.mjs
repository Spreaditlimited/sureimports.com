import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import { load } from './helpers/wallet-activation-fixture.mjs';
const require = createRequire(import.meta.url);
const profile = {
  pidUser: 'owner',
  userEmail: 'owner@example.test',
  userFirstname: 'Owner',
  userPhone: '08000000000',
  phone: null,
  userImage: null,
  businessName: 'Example',
};

function accountRoute({
  payload = { pidUser: 'owner' },
  token = 'fixture',
  fail = false,
  missing = false,
} = {}) {
  const state = { reads: 0, cleared: 0 };
  class JsonResponse extends Response {
    cookies = {
      set() {
        state.cleared++;
      },
    };
    static json(data, init) {
      return new JsonResponse(JSON.stringify(data), init);
    }
  }
  const route = load(
    'app/api/auth/me/route.ts',
    {
      'next/server': { NextResponse: JsonResponse },
      'next/headers': {
        cookies: async () => ({
          get: () => (token ? { value: token } : undefined),
        }),
      },
      '@/lib/jwt': { verifyToken: () => payload },
      '@/lib/prisma': {
        prisma: {
          async $queryRaw(sql, id) {
            state.reads++;
            assert.equal(id, 'owner');
            assert.ok(!sql.join('?').includes('userPassword'));
            if (fail) throw Error('Private database message');
            return missing ? [] : [profile];
          },
        },
      },
    },
    { console: { error() {} }, process: { env: { NODE_ENV: 'test' } } },
  );
  return { state, route };
}

test('account endpoint retrieves the public profile in one query and forbids shared caching', async () => {
  const { route, state } = accountRoute();
  const response = await route.GET();
  assert.equal(response.status, 200);
  assert.equal(state.reads, 1);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal((await response.json()).user.businessName, 'Example');
});
test('invalid sessions never query account data; removed users remain unauthorized', async () => {
  for (const options of [
    { token: null },
    { payload: null },
    { payload: { pidUser: 10 } },
  ]) {
    const { route, state } = accountRoute(options);
    assert.equal((await route.GET()).status, 401);
    assert.equal(state.reads, 0);
  }
  assert.equal((await accountRoute({ missing: true }).route.GET()).status, 401);
});
test('temporary database failure does not clear a valid login cookie', async () => {
  const { route, state } = accountRoute({ fail: true });
  const response = await route.GET();
  assert.equal(response.status, 503);
  assert.equal(state.cleared, 0);
  assert.ok(!(await response.text()).includes('Private database message'));
});

// Execute the actual provider with a small hook runtime so navigation and
// overlapping requests can be tested without a browser or real account.
function providerFixture(fetchImpl) {
  const slots = [],
    effects = [],
    pending = [],
    listeners = new Map();
  let cursor = 0,
    pathname = '/dashboard',
    time = 0;
  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  const hooks = {
    createContext: () => ({ Provider: 'provider' }),
    useContext() {},
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = initial;
      return [
        slots[i],
        (value) => {
          slots[i] = typeof value === 'function' ? value(slots[i]) : value;
        },
      ];
    },
    useRef(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = { current: initial };
      return slots[i];
    },
    useCallback(fn, deps) {
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) slots[i] = { fn, deps };
      return slots[i].fn;
    },
    useEffect(fn, deps) {
      const i = cursor++;
      if (!same(effects[i]?.deps, deps))
        pending.push(() => {
          effects[i]?.cleanup?.();
          effects[i] = { deps, cleanup: fn() };
        });
    },
  };
  const source = ts.transpileModule(
    readFileSync(
      new URL('../app/context/AuthContext.tsx', import.meta.url),
      'utf8',
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2020,
      },
    },
  ).outputText;
  const module = { exports: {} };
  const events = {
    addEventListener: (key, fn) => listeners.set(key, fn),
    removeEventListener: (key) => listeners.delete(key),
  };
  vm.runInNewContext(source, {
    module,
    exports: module.exports,
    require(id) {
      if (id === 'react') return hooks;
      if (id === 'next/navigation')
        return {
          usePathname: () => pathname,
          useRouter: () => ({ push() {}, replace() {} }),
        };
      if (id === '@/lib/auth/loginRedirect')
        return load('lib/auth/loginRedirect.ts');
      if (id.startsWith('@/')) return {};
      return require(id);
    },
    fetch: fetchImpl,
    console,
    URLSearchParams,
    Date: { now: () => time },
    document: { visibilityState: 'visible', ...events },
    window: {
      ...events,
      location: { search: '' },
      localStorage: { removeItem() {} },
    },
  });
  return {
    render(path = pathname) {
      pathname = path;
      cursor = 0;
      const result = module.exports.AuthProvider({ children: null });
      while (pending.length) pending.shift()();
      return result.props.value;
    },
    focus() {
      time += 61_000;
      listeners.get('focus')?.();
    },
  };
}
const settle = () => new Promise(setImmediate);

test('dashboard links prefetch only after pointer, keyboard or touch intent', () => {
  let active = false;
  const source = ts.transpileModule(
    readFileSync(new URL('../components/dashboard/navigation/DashboardLink.tsx', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 } },
  ).outputText;
  const module = { exports: {} };
  vm.runInNewContext(source, {
    module, exports: module.exports,
    require(id) {
      if (id === 'react') return { useState: () => [active, value => { active = value; }] };
      if (id === 'next/link') return { default: 'link' };
      return require(id);
    },
  });
  const Link = module.exports.default;
  for (const eventName of ['onMouseEnter', 'onFocus', 'onTouchStart']) {
    active = false;
    let forwarded = false;
    const props = { href: '/dashboard/orders', [eventName]: () => { forwarded = true; } };
    const initial = Link(props);
    assert.equal(initial.props.prefetch, false);
    assert.equal(initial.props.href, '/dashboard/orders');
    initial.props[eventName]({});
    assert.equal(forwarded, true);
    assert.equal(Link(props).props.prefetch, null);
  }
  assert.equal(Link({ href: '/dashboard/orders', prefetch: false }).props.prefetch, false);
});

test('overview, orders, invoices and wallet navigation share one account lookup', async () => {
  let calls = 0;
  const fixture = providerFixture(async () => {
    calls++;
    return Response.json({ user: profile });
  });
  fixture.render();
  await settle();
  for (const path of [
    '/dashboard/orders',
    '/dashboard/my-invoices',
    '/dashboard/wallet',
    '/dashboard/procurement/view-orders/saved',
  ])
    fixture.render(path);
  await settle();
  assert.equal(calls, 1);
  assert.equal(fixture.render().user.pidUser, 'owner');
  fixture.focus();
  await settle();
  assert.equal(calls, 2);
});
test('simultaneous explicit account checks share one in-flight request', async () => {
  let calls = 0;
  const fixture = providerFixture(async () => {
    calls++;
    return Response.json({ user: profile });
  });
  fixture.render();
  await settle();
  const value = fixture.render();
  assert.deepEqual(
    await Promise.all([
      value.checkAuth(),
      value.checkAuth(),
      value.checkAuth(),
    ]),
    [true, true, true],
  );
  assert.equal(calls, 2);
});
test('a slow account response cannot restore a user after logout', async () => {
  let resolve;
  const fixture = providerFixture((url) =>
    url.endsWith('/logout')
      ? Promise.resolve(Response.json({}))
      : new Promise((r) => {
          resolve = r;
        }),
  );
  const value = fixture.render();
  await value.logout();
  resolve(Response.json({ user: profile }));
  await settle();
  assert.equal(fixture.render().user, null);
});
