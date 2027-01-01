const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
function load(file, deps = {}) {
  const exports = {};
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(exports, (id) => {
    if (id in deps) return deps[id];
    throw Error(id);
  });
  return exports;
}
const policy = load('lib/faqs/policy.ts'),
  seed = require('../content/faqs/defaults.json');
const minimumPolicy = load('lib/procurement/minimumOrder.ts');
const settings = load('lib/faqs/settings.ts', {
  '@/lib/procurement/minimumOrder': minimumPolicy,
});
test('all seeded answers validate, are grouped, and include the confirmed customer answers', () => {
  const doc = policy.validateFaqDocument(seed);
  assert.equal(doc.sections.length, 10);
  assert.equal(policy.faqCount(doc), 68);
  const items = new Map(
    doc.sections.flatMap((s) => s.items).map((i) => [i.id, i]),
  );
  assert.match(
    items.get('consolidation-free').answer,
    /standard consolidation is free/i,
  );
  assert.match(items.get('warehouse-postcode').answer, /510000/);
  assert.match(items.get('doorstep-delivery').answer, /additional charge/);
  assert.match(items.get('doorstep-delivery').answer, /Fez/);
  assert.match(items.get('power-banks').answer, /must go by sea/);
  assert.match(items.get('pay-naira').answer, /pay in Nigerian naira/);
});
test('duplicate questions, identifiers, oversize answers and invalid visibility are rejected', () => {
  for (const change of [
    (d) => d.sections[0].items.push(structuredClone(d.sections[0].items[0])),
    (d) => (d.sections[1].id = d.sections[0].id),
    (d) => (d.sections[0].items[0].answer = 'a'.repeat(4001)),
    (d) => (d.sections[0].items[0].enabled = 'yes'),
  ]) {
    const doc = structuredClone(seed);
    change(doc);
    assert.throws(() => policy.validateFaqDocument(doc), policy.FaqInputError);
  }
});
test('unsafe related links cannot become public links', () => {
  for (const href of [
    'javascript:alert(1)',
    '//evil.com',
    'https://sureimports.com.evil.com/',
    'https://sureimports.com@evil.com/',
    'https://sureimports.com:44/',
    '/\\evil.com',
    '/x%0aevil',
    'https://evil.com',
  ])
    assert.equal(policy.validFaqHref(href), false, href);
  for (const href of [
    '/ship-with-us',
    '/contact-us#contact-options',
    'https://partner.sureimports.com',
    'https://linescout.sureimports.com/white-label',
  ])
    assert.equal(policy.validFaqHref(href), true, href);
});
test('hidden answers and empty groups are removed without modifying the saved draft', () => {
  const doc = structuredClone(seed);
  for (const item of doc.sections[0].items) item.enabled = false;
  const pub = policy.publicFaqDocument(doc);
  assert.equal(pub.sections.length, 9);
  assert.equal(doc.sections.length, 10);
  assert.equal(policy.faqCount(pub), 62);
});
test('search is local, accent-insensitive and finds terms across question and answer', () => {
  const item = {
    question: 'How do I pay?',
    answer: 'Pay in naira or ask about a supplier café.',
    id: 'q',
    enabled: true,
    links: [],
  };
  assert.equal(policy.matchesFaq(item, 'NAIRA PAY'), true);
  assert.equal(policy.matchesFaq(item, 'cafe'), true);
  assert.equal(policy.matchesFaq(item, 'naira warranty'), false);
});
test('saving a draft cannot publish it and stale saves fail atomically', async () => {
  const { faqStore, FaqConflict } = load('lib/faqs/store.ts', {
    './policy': policy,
  });
  let row = {
    draftJson: JSON.stringify(seed),
    publishedJson: JSON.stringify(seed),
    revision: 2,
    publishedAt: new Date(),
    updatedAt: new Date(),
  };
  const calls = [];
  let conflict = false;
  const db = {
    $queryRaw: async () => [row],
    $executeRaw: async (parts, ...values) => {
      const sql = parts.join('?');
      calls.push(sql);
      if (conflict) return 0;
      row = {
        ...row,
        draftJson: values[0],
        publishedJson: sql.includes('publishedJson=')
          ? values[1]
          : row.publishedJson,
        revision: row.revision + 1,
      };
      return 1;
    },
    $transaction: (fn) => fn(db),
  };
  const changed = structuredClone(seed);
  changed.sections[0].items[0].answer = 'Updated draft answer.';
  const store = faqStore(db);
  let saved = await store.save(changed, 2, 'save', 'ADMIN');
  assert.equal(
    saved.published.sections[0].items[0].answer,
    seed.sections[0].items[0].answer,
  );
  assert.doesNotMatch(calls[0], /publishedJson=/);
  changed.sections[0].items[1].enabled = false;
  saved = await store.save(changed, 3, 'publish', 'ADMIN');
  assert.equal(
    saved.published.sections[0].items[0].answer,
    'Updated draft answer.',
  );
  assert.equal(
    saved.published.sections[0].items.some(
      (i) => i.id === changed.sections[0].items[1].id,
    ),
    false,
  );
  assert.match(calls[1], /WHERE id=1 AND revision=/);
  conflict = true;
  await assert.rejects(
    () => store.save(seed, 2, 'publish', 'ADMIN'),
    FaqConflict,
  );
  for (const action of ['bad', ['publish'], null])
    await assert.rejects(
      () => store.save(seed, 4, action, 'ADMIN'),
      policy.FaqInputError,
    );
});
test('public reader selects only published content and cannot fall through to a draft', async () => {
  const queries = [];
  let published = null;
  const reader = load('lib/faqs/public.ts', {
    'server-only': {},
    'next/cache': { unstable_cache: (fn) => fn },
    react: { cache: (fn) => fn },
    '@/lib/prisma': {
      prisma: {
        exchange_rate: {
          findUnique: async () => ({
            procurementMinimumOrderNgn: 50000,
            service_charge: '15',
          }),
        },
        $queryRaw: async (parts) => {
          queries.push(parts.join('?'));
          return [{ publishedJson: published, publishedAt: new Date() }];
        },
      },
    },
    './policy': policy,
    './settings': settings,
    '@/lib/procurement/minimumOrder': minimumPolicy,
  });
  assert.equal(await reader.getPublicFaqs(), null);
  assert.doesNotMatch(queries[0], /draftJson/);
  published = JSON.stringify(seed);
  const result = await reader.getPublicFaqs();
  assert.equal(policy.faqCount(result.document), 68);
  assert.match(
    result.document.sections[0].items.find((i) => i.id === 'small-first-order')
      .answer,
    /₦50,000/,
  );
  assert.doesNotMatch(
    JSON.stringify(result.document),
    /\{\{procurementMinimumOrderNgn\}\}/,
  );
});

test('unsigned SQL revisions serialize as safe JSON numbers', async () => {
  const { faqStore } = load('lib/faqs/store.ts', { './policy': policy });
  const result = await faqStore({
    $queryRaw: async () => [
      {
        draftJson: JSON.stringify(seed),
        publishedJson: null,
        revision: 2n,
        publishedAt: null,
        updatedAt: new Date(),
      },
    ],
  }).read();
  assert.equal(result.revision, 2);
  assert.doesNotThrow(() => JSON.stringify(result));
});

test('legacy documents gain editable SEO settings and hidden incomplete answers cannot be published', () => {
  const legacy = structuredClone(seed);
  delete legacy.seo;
  assert.equal(
    policy.validateFaqDocument(legacy).seo.title,
    policy.defaultFaqSeo.title,
  );
  const doc = structuredClone(seed);
  doc.sections[0].items.push({
    id: 'new-draft',
    question: '',
    answer: '',
    enabled: false,
    links: [],
  });
  assert.doesNotThrow(() => policy.validateFaqDocument(doc));
  doc.sections[0].items.at(-1).enabled = true;
  assert.throws(() => policy.validateFaqDocument(doc), policy.FaqInputError);
});

test('minimum-order answers follow admin values without changing the stored template', () => {
  for (const [amount, label] of [
    [50000, '₦50,000'],
    [75000, '₦75,000'],
    [100000, '₦100,000'],
  ]) {
    const resolved = settings.resolveFaqFinancialSettings(seed, amount, 15);
    const item = resolved.sections
      .flatMap((s) => s.items)
      .find((i) => i.id === 'small-first-order');
    assert.ok(item.answer.includes(label));
    assert.ok(!item.answer.includes(settings.PROCUREMENT_MINIMUM_TOKEN));
  }
  assert.ok(
    seed.sections[0].items
      .find((i) => i.id === 'small-first-order')
      .answer.includes(settings.PROCUREMENT_MINIMUM_TOKEN),
  );
});

test('purchasing fee follows the admin percentage and explains the service scope', () => {
  for (const fee of ['15', '13', '12.5', '0']) {
    const resolved = settings.resolveFaqFinancialSettings(seed, 50000, fee);
    const answer = resolved.sections
      .flatMap((s) => s.items)
      .find((i) => i.id === 'purchase-fee').answer;
    assert.ok(answer.includes(`${fee}% of the product cost`));
    for (const phrase of [
      'verifying the supplier',
      'paying the supplier',
      'receiving your products',
      'consolidating purchases',
    ])
      assert.ok(answer.includes(phrase));
    assert.ok(!answer.includes(settings.PURCHASING_FEE_TOKEN));
  }
});

test('RMB rate follows the admin setting without inventing a missing conversion', () => {
  for (const rate of [230, 240.5]) {
    const d = settings.resolveFaqFinancialSettings(seed, 50000, 15, rate);
    const answer = d.sections
      .flatMap((s) => s.items)
      .find((i) => i.id === 'rmb-yuan-rate').answer;
    assert.ok(answer.includes(`₦${rate} for RMB 1`));
    assert.ok(!answer.includes(settings.RMB_RATE_TOKEN));
  }
  const d = settings.resolveFaqFinancialSettings(seed, 50000, 15, null);
  assert.match(
    d.sections.flatMap((s) => s.items).find((i) => i.id === 'rmb-yuan-rate')
      .answer,
    /Check your order breakdown/,
  );
});

test('rate board reads phone and laptop shipping from saved settings in the same Nigeria rates query', async () => {
  const calls = [];
  const { nigeriaFaqRates } = load('lib/faqs/rates.ts', {
    'server-only': {},
    '@/lib/prisma': {
      prisma: {
        $queryRaw: async (parts) => {
          calls.push(parts.join('?'));
          return [
            {
              shippingPlanName: 'NORMAL_SHIPPING',
              shippingPlanRate: 14,
              shippingPlanUnit: 'KG',
              seaRate: 500000,
              phoneNgn: 30000,
              laptopNgn: 50000,
            },
          ];
        },
      },
    },
  });
  const rates = await nigeriaFaqRates();
  assert.deepEqual(
    rates.filter((r) => r.unit === 'phone' || r.unit === 'laptop'),
    [
      {
        label: 'Phone shipping',
        amount: 30000,
        unit: 'phone',
        currency: 'NGN',
      },
      {
        label: 'Laptop shipping',
        amount: 50000,
        unit: 'laptop',
        currency: 'NGN',
      },
    ],
  );
  assert.equal(calls.length, 1);
  assert.match(calls[0], /nigeria_device_shipping_settings/);
});

test('FAQ search understands buyer wording, currency aliases, punctuation and a single long-word typo', () => {
  const items = seed.sections.flatMap((section) =>
    section.items.map((item) => ({ item, group: section.title })),
  );
  const checks = [
    ['what is your yuan rate?', 'rmb-yuan-rate'],
    ["What's your sea shipping rate?", 'sea-rates'],
    ['What is the minimum sea shipping quantity?', 'minimum-shipment'],
    ['how much is sea freight?', 'sea-rates'],
    ['minimum cubic metres', 'minimum-shipment'],
    ['warehouse post-code', 'warehouse-postcode'],
    ['consolidaion', 'consolidation-free'],
    ['batteries', 'built-in-batteries'],
    ['₦ payment', 'pay-naira'],
    ['how can I track my shipment?', 'track-warehouse'],
  ];
  for (const [query, id] of checks) {
    const row = items.find((row) => row.item.id === id);
    assert.ok(
      policy.matchesFaq(row.item, query, row.group),
      `${query} should find ${id}`,
    );
  }
});
test('search excludes disabled items and unrelated words; numeric amounts must match exactly', () => {
  const item = {
    id: 'x',
    enabled: true,
    question: 'Minimum sea shipment',
    answer: 'The minimum is 0.1 CBM.',
    links: [],
  };
  assert.equal(policy.matchesFaq(item, '0.1 cbm'), true);
  assert.equal(policy.matchesFaq(item, '0.2 cbm'), false);
  assert.equal(policy.matchesFaq(item, 'airplanes'), false);
  assert.equal(policy.matchesFaq({ ...item, enabled: false }, ''), false);
  assert.equal(policy.matchesFaq(item, 'how do I'), false);
  assert.equal(policy.matchesFaq(item, '?!'), true);
  assert.equal(policy.matchesFaq(item, 'minimum warranty'), false);
});
test('question matches rank ahead of answer mentions, clearing search restores document order', () => {
  const base = { id: 'x', enabled: true, links: [] };
  const direct = {
    ...base,
    question: 'What is your sea shipping rate?',
    answer: 'Check the rate board.',
  };
  const mention = {
    ...base,
    question: 'How do I pay?',
    answer: 'Your sea shipping rate appears on the invoice.',
  };
  assert.ok(
    policy.faqSearchScore(direct, 'sea shipping rate') >
      policy.faqSearchScore(mention, 'sea shipping rate'),
  );
  assert.equal(policy.faqSearchScore(direct, ''), 0);
  assert.equal(policy.faqSearchScore(mention, ''), 0);
});
