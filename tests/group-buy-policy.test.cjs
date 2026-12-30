const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  ts = require('typescript'),
  path = require('path');
function load(file, mocks = {}) {
  const m = { exports: {} };
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(
    (id) =>
      id in mocks
        ? mocks[id]
        : id.startsWith('./')
          ? load(path.resolve(path.dirname(file), id + '.ts'), mocks)
          : require(id),
    m,
    m.exports,
  );
  return m.exports;
}
const p = load('lib/group-buy/policy.ts');
test('Only approved HTTPS Cloudinary media and bounded product suggestions are accepted', () => {
  assert(
    !p.suggestionInput.safeParse({
      title: 'fan',
      productUrl: 'javascript:alert(1)',
      description: 'hi',
    }).success,
  );
  assert(
    !p.suggestionInput.safeParse({
      title: 'fan',
      productUrl: 'https://example.com',
      description: 'x'.repeat(1201),
    }).success,
  );
  assert(!p.imageUrl.safeParse('https://example.com/image.png').success);
  assert(!p.safeUrl.safeParse('https://user:pass@example.com').success);
});
test('Reseller purchases require approved options and 50-unit lots, including direct requests', () => {
  const c = {
    status: 'OPEN',
    closesAt: new Date(Date.now() + 60000),
    minimumPerOrder: 50,
    quantityStep: 50,
    variants: ['Black'],
  };
  for (const quantity of [50, 100, 150])
    assert.doesNotThrow(() => p.validateJoin(c, quantity, 'Black'));
  for (const quantity of [0, 1, 49, 51, 75, 99, 150.5]) {
    assert.throws(() => p.validateJoin(c, quantity, 'Black'));
    assert(!p.resellerQuantity.safeParse(quantity).success);
  }
  assert.throws(() => p.validateJoin(c, 50, 'Other'));
  assert.throws(() => p.validateJoin({ ...c, status: 'DRAFT' }, 50, 'Black'));
  assert.throws(() =>
    p.validateJoin({ ...c, closesAt: new Date(0) }, 50, 'Black'),
  );
  assert.throws(() =>
    p.validateJoin({ ...c, minimumPerOrder: 1, quantityStep: 1 }, 1, 'Black'),
  );
});
test('Supplier MOQ is kept exact while reseller purchase limits remain fixed', () => {
  const input = {
    title: 'Desk fan',
    slug: 'desk-fan',
    summary: 'A bulk buy',
    description: 'Product details',
    specifications: 'Specification',
    imageUrl: 'https://res.cloudinary.com/example/image/upload/fan.png',
    variants: ['White'],
    unitPriceMinor: 100000,
    minimumQuantity: 125,
    maximumQuantity: 500,
    minimumPerOrder: 50,
    quantityStep: 50,
    maximumParticipants: null,
    closesAt: '2027-06-01T12:00:00Z',
    quoteValidUntil: '2027-06-02T12:00:00Z',
    arrivalFrom: '2027-07-01',
    arrivalTo: '2027-08-01',
    shippingMethod: 'SEA',
    visibility: 'PUBLIC',
    supplierUrl: 'https://example.com/fan',
    costingNotes: 'Supplier MOQ 125',
  };
  assert.equal(p.campaignInput.parse(input).minimumQuantity, 125);
  assert(!p.campaignInput.safeParse({ ...input, minimumPerOrder: 1 }).success);
  assert(!p.campaignInput.safeParse({ ...input, quantityStep: 1 }).success);
});
test('Local payment simulation requires every environment and isolated-database guard', () => {
  const env = { ...process.env };
  const payments = load('lib/group-buy/payments.ts', {
    '@/lib/prisma': {},
    './store': {},
    './policy': p,
  });
  try {
    process.env.GROUP_BUY_LOCAL_SIMULATION = '1';
    process.env.NODE_ENV = 'development';
    delete process.env.VERCEL;
    process.env.DATABASE_URL =
      'mysql://test:test@127.0.0.1:13317/sureimports_cms_preview';
    assert(payments.localSimulationAllowed());
    for (const url of [
      'mysql://x:x@195.35.29.41/sureimports',
      'mysql://x:x@localhost/sureimports',
    ]) {
      process.env.DATABASE_URL = url;
      assert(!payments.localSimulationAllowed());
    }
    process.env.DATABASE_URL = 'mysql://x:x@localhost/sureimports_cms_preview';
    process.env.NODE_ENV = 'production';
    assert(!payments.localSimulationAllowed());
    process.env.NODE_ENV = 'development';
    process.env.VERCEL = '1';
    assert(!payments.localSimulationAllowed());
  } finally {
    for (const key of Object.keys(process.env))
      if (!(key in env)) delete process.env[key];
    Object.assign(process.env, env);
  }
});
test('Price uses integer minor units and public projection excludes all supplier costs and customer data', () => {
  const view = p.publicCampaign({
    id: '1',
    title: 'Good',
    unitPriceMinor: 1250000n,
    variants: '["Black"]',
    supplierUrl: 'private',
    costingNotes: 'private',
    pidUser: 'private',
  });
  assert.equal(view.unitPriceMinor, 1250000);
  assert.deepEqual(view.variants, ['Black']);
  assert(!JSON.stringify(view).includes('private'));
  assert.equal(p.money(1250000), '₦12,500');
});
test('Side-effect worker and live provider are blocked in development', async () => {
  const payments = load('lib/group-buy/payments.ts', {
    '@/lib/prisma': {
      prisma: {
        $executeRaw: async () => 1,
        $queryRaw: async () => [
          { reference: 'GB_x', pidUser: 'u', status: 'RESERVED', paidAt: null },
        ],
      },
    },
    './store': {},
    './policy': p,
  });
  const old = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';
  try {
    await assert.rejects(
      payments.verify('GB_x', 'u'),
      /Live payments are disabled/,
    );
  } finally {
    process.env.NODE_ENV = old;
  }
});
test('Unknown email delivery outcomes are held for review and not automatically resent', async () => {
  let status = 'PENDING',
    calls = 0;
  const row = {
    id: 'n',
    pidUser: 'u',
    campaignId: 'c',
    purchaseId: 'p',
    kind: 'RECEIPT',
    title: 'Test <product>',
    quantity: 1,
    variant: 'A & B',
    amountMinor: 10000,
  };
  const db = {
    $queryRaw: async () => (status === 'PENDING' ? [row] : []),
    $executeRaw: async (sql) => {
      const text = sql.join('?');
      if (text.includes("status='SENDING'") && text.includes('WHERE id=')) {
        if (status !== 'PENDING') return 0;
        status = 'SENDING';
        return 1;
      }
      if (text.includes("status='REVIEW'") && text.includes('WHERE id='))
        status = 'REVIEW';
      return 1;
    },
  };
  const worker = load('lib/group-buy/delivery.ts', {
    '@/lib/prisma': { prisma: db },
    '@/lib/marketing/unsubscribeToken': {
      createMarketingUnsubscribeToken: () => 'fixture',
    },
    '@/lib/email/xMail': async () => {
      throw Error('No real mail');
    },
    './policy': p,
  });
  const send = async () => {
    calls++;
    throw Error('Acknowledgement lost');
  };
  await worker.deliverGroupBuyEmails({ send });
  assert.equal(status, 'REVIEW');
  await worker.deliverGroupBuyEmails({ send });
  assert.equal(calls, 1);
});
test('Invitations recheck exclusions at delivery and transactional copy escapes product values', async () => {
  for (const excluded of [true, false]) {
    let sent = 0,
      body = '';
    const row = {
      id: 'n',
      kind: excluded ? 'INVITATION' : 'RECEIPT',
      campaignStatus: 'OPEN',
      closesAt: new Date(Date.now() + 100000),
      unsubscribedAt: excluded ? new Date() : null,
      contactStatus: 'ACTIVE',
      title: 'Product',
      quantity: 1,
      variant: '<script>bad</script>',
      amountMinor: 1200,
    };
    const db = { $queryRaw: async () => [row], $executeRaw: async () => 1 };
    const worker = load('lib/group-buy/delivery.ts', {
      '@/lib/prisma': { prisma: db },
      '@/lib/marketing/unsubscribeToken': {
        createMarketingUnsubscribeToken: () => 'fixture',
      },
      '@/lib/email/xMail': async () => {},
      './policy': p,
    });
    await worker.deliverGroupBuyEmails({
      send: async (x) => {
        sent++;
        body = x.xBody1;
      },
    });
    assert.equal(sent, excluded ? 0 : 1);
    if (!excluded) {
      assert(!body.includes('<script>'));
      assert(body.includes('&lt;script&gt;'));
    }
  }
});

test('Group Buy sign-in returns to the intended campaign without permitting external redirects', () => {
  const redirects = load('lib/auth/loginRedirect.ts');
  assert.equal(
    redirects.getSafeLoginRedirect('/group-buy/rechargeable-fans'),
    '/group-buy/rechargeable-fans',
  );
  assert.equal(
    redirects.getSafeLoginRedirect('/group-buy?tab=board'),
    '/group-buy?tab=board',
  );
  assert.equal(
    redirects.getSafeLoginRedirect('//evil.example/group-buy'),
    '/dashboard',
  );
  assert(redirects.shouldHydrateAuthPath('/group-buy'));
});
