const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  ts = require('typescript'),
  vm = require('node:vm');
const React = require('react'),
  { renderToStaticMarkup } = require('react-dom/server');
function load(file, modules) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText,
    {
      exports,
      URLSearchParams,
      encodeURIComponent,
      require: (id) => {
        if (id in modules) return modules[id];
        throw Error('Unexpected import ' + id);
      },
    },
  );
  return exports;
}
const ui = {
  react: React,
  'react/jsx-runtime': require('react/jsx-runtime'),
  'next/link': {
    __esModule: true,
    default: ({ children, prefetch, ...props }) =>
      React.createElement('a', props, children),
  },
};
test('supplier-dispatch link is visible without expanding the shipping request', () => {
  const { default: Card } = load(
    'app/dashboard/shipping-only/components/OrderCardShippingOnly.tsx',
    {
      ...ui,
      '@/components/warehouse/useWarehouseConfirmation': {
        useWarehouseConfirmation: () => ({
          confirm: async () => false,
          confirmationDialog: null,
        }),
      },
      '@/lib/warehouse/confirmation': { warehouseConfirmationCopy: {} },
      '@/components/warehouse/ShipmentTrackingReference': {
        __esModule: true,
        default: () => null,
      },
      '@/lib/shippingPresentation': {
        shippingOptionLabel: () => 'Normal shipping',
      },
      'next/navigation': {
        useRouter: () => ({}),
        usePathname: () => '/dashboard/shipping-only/all',
      },
      'lucide-react': new Proxy({}, { get: () => () => null }),
      sonner: { toast: {} },
      '@/_lib/utils': { cn: (...v) => v.filter(Boolean).join(' ') },
      '@/app/context/AuthContext': {
        useAuth: () => ({ user: { pidUser: 'local-customer' } }),
      },
    },
  );
  const html = renderToStaticMarkup(
    React.createElement(Card, {
      id: 1,
      pidShippingOnly: 'SL-local-fixture',
      shippingName: 'Sample shipment',
      shippingTo: 'Nigeria',
      status: 'request-received',
      createdAt: '2027-01-02T00:00:00Z',
    }),
  );
  assert(html.includes('Supplier dispatches &amp; warehouse updates'));
  assert(
    html.includes(
      '/dashboard/warehouse?originKind=SHIPPING_ONLY&amp;originId=SL-local-fixture',
    ),
  );
  assert(!html.includes('Expected Shipments'));
});
function route({ signedIn = true, owner = 'customer', existing = true } = {}) {
  const created = [];
  const modules = {
    ...ui,
    '@/components/warehouse/WarehouseBoard': {
      __esModule: true,
      default: () => null,
    },
    '@/lib/warehouse/customer': {
      resolveWarehouseCustomer: async () => {
        if (!signedIn) throw Error('Expired');
        return { id: 'customer', kind: 'CUSTOMER' };
      },
    },
    '@/lib/warehouse/store': {
      warehouseOrigin: async () => ({ pidUser: owner }),
      initializeWarehouse: async (...args) => {
        created.push(args);
        return { id: 'workspace-new' };
      },
    },
    '@/lib/prisma': {
      prisma: {
        $queryRaw: async () => (existing ? [{ id: 'workspace-existing' }] : []),
      },
    },
    'next/navigation': {
      redirect: (location) => {
        throw Object.assign(Error('redirect'), { location });
      },
    },
  };
  return {
    Page: load('app/dashboard/warehouse/page.tsx', modules).default,
    created,
  };
}
const query = () =>
  Promise.resolve({
    originKind: 'SHIPPING_ONLY',
    originId: 'SL-local-fixture',
  });
test('owned shipping requests open the existing workspace', async () => {
  const { Page, created } = route();
  await assert.rejects(
    Page({ searchParams: query() }),
    (e) => e.location === '/dashboard/warehouse/workspace-existing',
  );
  assert.equal(created.length, 0);
});
test('a first visit initializes only the signed-in customer’s shipping workspace', async () => {
  const { Page, created } = route({ existing: false });
  await assert.rejects(
    Page({ searchParams: query() }),
    (e) => e.location === '/dashboard/warehouse/workspace-new',
  );
  assert.equal(created.length, 1);
  assert.equal(created[0][2], 'SHIPPING_ONLY');
  assert.equal(created[0][3], 'SL-local-fixture');
});
test('another customer’s request is denied before initialization', async () => {
  const { Page, created } = route({ owner: 'other', existing: false });
  await assert.rejects(
    Page({ searchParams: query() }),
    (e) => e.location === '/dashboard/warehouse',
  );
  assert.equal(created.length, 0);
});
test('an expired session retains the exact shipment destination through sign-in', async () => {
  const { Page } = route({ signedIn: false });
  await assert.rejects(Page({ searchParams: query() }), (e) => {
    const url = new URL(e.location, 'http://localhost');
    return (
      url.pathname === '/auth/login' &&
      url.searchParams.get('next') ===
        '/dashboard/warehouse?originKind=SHIPPING_ONLY&originId=SL-local-fixture'
    );
  });
});
