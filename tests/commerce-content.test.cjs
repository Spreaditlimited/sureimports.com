const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );
const { validateContent } = require('../lib/commerce-content/policy.ts');
const {
  signCommercePreview,
  readCommercePreview,
} = require('../lib/commerce-content/preview.ts');
const {
  commerceContentStore,
  ContentConflict,
} = require('../lib/commerce-content/store.ts');
const defaults = require('../lib/commerce-content/defaults.json');
test('all registered shop and car documents validate without content changes', () => {
  assert.equal(new Set(defaults.map((d) => d.key)).size, defaults.length);
  for (const d of defaults)
    assert.deepEqual(validateContent(d.data, d.data, d.key), d.data, d.key);
});
test('dynamic fields, route identities, prices and unsafe URLs are protected', () => {
  for (const [next, old] of [
    [{ text: 'Buy now' }, { text: 'Buy {s0} now' }],
    [{ slug: 'other' }, { slug: 'iphone' }],
    [{ price: 2 }, { price: 1 }],
    [{ href: 'javascript:alert(1)' }, { href: '/shop' }],
    [{ text: '<script>alert(1)</script>' }, { text: 'Buy' }],
    [{ text: 'Buy', extra: 'unknown' }, { text: 'Buy' }],
  ])
    assert.throws(() => validateContent(next, old));
  assert.deepEqual(
    validateContent({ text: 'Our data: storage options' }, { text: 'Buy' }),
    { text: 'Our data: storage options' },
  );
});
test('protected selections can be reordered but cannot invent route identities', () => {
  const old = [
    { use: 'family', text: 'Family' },
    { use: 'work', text: 'Work' },
  ];
  assert.deepEqual(
    validateContent([...old].reverse(), old),
    [...old].reverse(),
  );
  assert.throws(() => validateContent([{ use: 'invented', text: 'New' }], old));
});
test('videos accept replacement YouTube IDs and reject duplicates', () => {
  const old = [{ id: 'Ml_OCW7z0gk', kind: 'demo' }];
  assert.deepEqual(
    validateContent(
      [{ id: 'hkaOgBrpGcQ', kind: 'story' }],
      old,
      'retail.videos',
    ),
    [{ id: 'hkaOgBrpGcQ', kind: 'story' }],
  );
  assert.throws(() => validateContent([old[0], old[0]], old, 'retail.videos'));
  assert.throws(() =>
    validateContent([{ id: 'invalid', kind: 'demo' }], old, 'retail.videos'),
  );
});
test('draft tokens reject tampering, expiry, excessive lifetime and missing secrets', () => {
  const secret = 'x'.repeat(48),
    payload = {
      key: defaults[0].key,
      revision: 1,
      expires: Date.now() + 60000,
    };
  const token = signCommercePreview(payload, secret);
  assert.deepEqual(readCommercePreview(token, secret), payload);
  for (const invalid of [
    token + 'x',
    token.replace(/^./, '_'),
    signCommercePreview({ ...payload, expires: Date.now() - 1 }, secret),
    signCommercePreview({ ...payload, expires: Date.now() + 3600000 }, secret),
  ])
    assert.equal(readCommercePreview(invalid, secret), null);
  assert.equal(readCommercePreview(token, undefined), null);
  assert.throws(() => signCommercePreview(payload, 'short'));
});
function database() {
  let row = null;
  const revisions = [];
  const db = {
    $transaction: async (fn) => fn(db),
    $queryRaw: async (parts, ...args) => {
      const sql = parts.join('?');
      if (sql.includes('SELECT content'))
        return revisions.filter(
          (r) => r.documentKey === args[0] && r.revision === args[1],
        );
      if (sql.includes('FROM commerce_content_documents'))
        return row ? [structuredClone(row)] : [];
      return revisions;
    },
    $executeRaw: async (parts, ...args) => {
      const sql = parts.join('?');
      if (sql.startsWith('INSERT INTO commerce_content_documents'))
        row = {
          documentKey: args[0],
          draft: args[1],
          published: args[2],
          revision: args[3],
          publishedRevision: args[4],
        };
      else if (sql.startsWith('INSERT INTO commerce_content_revisions'))
        revisions.push({
          documentKey: args[0],
          revision: args[1],
          action: args[2],
          content: args[3],
          actor: args[4],
        });
      else if (sql.includes('SET published=')) {
        row.published = args[0];
        row.publishedRevision = args[1];
        row.revision = args[2];
      } else if (sql.includes('SET draft=')) {
        row.draft = args[0];
        row.revision = args[1];
      }
      return 1;
    },
  };
  return { db, getRow: () => row, revisions };
}
test('draft, publish and restore remain separate and stale writes fail', async () => {
  const d = defaults.find((x) => x.key === 'retail.featured'),
    state = database(),
    store = commerceContentStore(state.db),
    data = structuredClone(d.data);
  const input = { key: d.key, actor: 'test-admin' };
  await store.write({ ...input, action: 'draft', revision: 0, data });
  assert.equal(state.getRow().published, null);
  await assert.rejects(
    store.write({ ...input, action: 'draft', revision: 0, data }),
    ContentConflict,
  );
  await store.write({ ...input, action: 'publish', revision: 1 });
  assert.deepEqual(JSON.parse(state.getRow().published), data);
  const published = state.getRow().published;
  await store.write({
    ...input,
    action: 'restore',
    revision: 2,
    restoreRevision: 1,
  });
  assert.equal(state.getRow().published, published);
  assert.equal(state.getRow().publishedRevision, 2);
  assert.deepEqual(
    state.revisions.map((r) => r.action),
    ['draft', 'publish', 'restore'],
  );
});
test('new-row races are reported as edit conflicts', async () => {
  const store = commerceContentStore({
    $transaction: async () => {
      throw Object.assign(Error('unique'), { code: 'P2002' });
    },
  });
  await assert.rejects(
    store.write({
      key: defaults[0].key,
      revision: 0,
      action: 'draft',
      data: defaults[0].data,
      actor: 'test',
    }),
    ContentConflict,
  );
});

const {
  listingDefinition,
  listingKey,
  emptyListingContent,
} = require('../lib/commerce-content/listing.ts');
const {
  parseListingContent,
  readListingContent,
  saveListingContent,
} = require('../lib/commerce-content/listing-store.ts');
test('new retail and vehicle listing content resolves without adding hardcoded registry entries', () => {
  assert.equal(
    listingDefinition(listingKey('retail', 'STORE9999999999999')).route,
    '/shop/STORE9999999999999',
  );
  assert.equal(
    listingDefinition(listingKey('vehicle', 'new-car-model')).area,
    'cars',
  );
  for (const key of [
    'listing.vehicle.../admin',
    'listing.vehicle.UPPER',
    'listing.retail.test?redirect=evil',
    'other.kind.id',
  ])
    assert.equal(listingDefinition(key), undefined);
});
test('listing content requires a loaded revision, complete FAQs and excludes pricing fields', () => {
  assert.throws(() => parseListingContent(null));
  assert.throws(() =>
    parseListingContent({ revision: -1, data: emptyListingContent }),
  );
  assert.throws(() =>
    parseListingContent({
      revision: 0,
      data: { ...emptyListingContent, price: 99 },
    }),
  );
  assert.throws(() =>
    parseListingContent({
      revision: 0,
      data: {
        ...emptyListingContent,
        faqs: [{ question: 'Warranty?', answer: '' }],
      },
    }),
  );
  const data = {
    ...structuredClone(emptyListingContent),
    body: 'Sourced from China.',
    faqs: [{ question: 'Where do you ship from?', answer: 'China.' }],
  };
  assert.deepEqual(parseListingContent(JSON.stringify({ revision: 0, data })), {
    revision: 0,
    data,
  });
});
test('moving an existing vehicle guide into its listing preserves published edits', async () => {
  const key = 'listing.vehicle.new-model',
    publishedGuide = {
      title: 'Owner title',
      paragraphs: ['Our first paragraph.', 'Our second paragraph.'],
      checks: ['Confirmed fact'],
    },
    seo = {
      title: 'Search title',
      description: 'Search description',
      socialTitle: '',
      socialDescription: '',
    };
  const db = {
    $queryRaw: async (parts, ...args) =>
      args[0] === key
        ? []
        : args[0] === 'vehicle.guide.new-model'
          ? [{ published: JSON.stringify(publishedGuide) }]
          : [{ published: seo }],
  };
  const result = await readListingContent(db, key);
  assert.equal(result.revision, 0);
  assert.equal(result.data.heading, 'Owner title');
  assert.equal(
    result.data.body,
    'Our first paragraph.\n\nOur second paragraph.',
  );
  assert.equal(result.data.highlights, 'Confirmed fact');
  assert.deepEqual(result.data.seo, seo);
});
test('inline saves publish draft and public copy together and log the listing operation', async () => {
  const calls = [];
  const db = {
    $queryRaw: async () => [{ revision: 4 }],
    $executeRaw: async (parts, ...args) => {
      calls.push({ sql: parts.join('?'), args });
      return 1;
    },
  };
  await saveListingContent(
    db,
    'listing.retail.STORE999',
    { revision: 4, data: emptyListingContent },
    'test-admin',
  );
  assert.match(calls[0].sql, /SET draft=\?,published=\?,revision=/);
  assert.equal(calls[0].args[0], calls[0].args[1]);
  assert.equal(calls[0].args[2], 5);
  assert.match(calls[1].sql, /'listing-save'/);
  const before = calls.length;
  await assert.rejects(
    saveListingContent(
      db,
      'listing.retail.STORE999',
      { revision: 3, data: emptyListingContent },
      'test-admin',
    ),
    ContentConflict,
  );
  assert.equal(calls.length, before);
});
