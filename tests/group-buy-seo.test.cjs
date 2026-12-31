const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(file) {
  const full = path.resolve(root, file);
  if (full.endsWith('.json')) return require(full);
  if (cache.has(full)) return cache.get(full).exports;
  const m = { exports: {} };
  cache.set(full, m);
  new Function(
    'require',
    'module',
    'exports',
    ts.transpileModule(fs.readFileSync(full, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
  )(
    (name) => {
      if (name.startsWith('@/'))
        return load(name.slice(2) + (path.extname(name) ? '' : '.ts'));
      if (name.startsWith('.'))
        return load(
          path.resolve(path.dirname(full), name) +
            (path.extname(name) ? '' : '.ts'),
        );
      return require(name);
    },
    m,
    m.exports,
  );
  return m.exports;
}
const {
  groupBuyMetadata,
  campaignMetadata,
  groupBuySchema,
  breadcrumbSchema,
  schemaJson,
} = load('lib/group-buy/seo.ts');
const campaign = {
  slug: 'somostel-dy31a',
  title: 'Somostel DY31A',
  summary: 'A power bank for accessory retailers.',
  imageUrl:
    'https://res.cloudinary.com/djprcwnsz/image/upload/f_auto,q_auto,c_limit,w_1200/v1798728594/sureimports/group-buy/somostel/dy31a-20261231.webp',
  visibility: 'PUBLIC',
};
test('landing metadata has one brand and consistent canonical and share copy', () => {
  assert.equal(
    groupBuyMetadata.title.absolute.split('Sure Imports').length - 1,
    1,
  );
  assert.equal(
    groupBuyMetadata.openGraph.url,
    groupBuyMetadata.alternates.canonical,
  );
  assert.equal(
    groupBuyMetadata.twitter.title,
    groupBuyMetadata.openGraph.title,
  );
  assert.equal(
    groupBuyMetadata.twitter.description,
    groupBuyMetadata.description,
  );
});
test('campaign shares use their own URL, copy and a stable product image', () => {
  const meta = campaignMetadata(campaign);
  assert.equal(meta.openGraph.url, meta.alternates.canonical);
  assert.equal(meta.twitter.title, meta.title.absolute);
  assert.equal(meta.twitter.description, campaign.summary);
  assert.deepEqual(meta.twitter.images, meta.openGraph.images);
  assert(meta.openGraph.images[0].url.includes('/f_jpg,q_85/v1798728594/'));
  assert(!meta.openGraph.images[0].url.includes('f_auto'));
  assert.equal(
    campaignMetadata({ ...campaign, visibility: 'UNLISTED' }).robots.index,
    false,
  );
});
test('collection and breadcrumbs describe only supplied visible pages, without invented offers', () => {
  const graph = groupBuySchema([campaign]);
  const list = graph['@graph'][0].mainEntity;
  assert.equal(list.numberOfItems, 1);
  assert.equal(
    list.itemListElement[0].item.url,
    'https://www.sureimports.com/group-buy/somostel-dy31a',
  );
  assert.equal(groupBuySchema([])['@graph'][0].mainEntity.numberOfItems, 0);
  assert.equal(breadcrumbSchema(campaign).itemListElement.length, 3);
  assert(!JSON.stringify(graph).includes('"offers"'));
});
test('database-authored text cannot terminate the JSON-LD script', () => {
  const title = '</script><script>alert(1)</script>';
  const encoded = schemaJson(groupBuySchema([{ ...campaign, title }]));
  assert(!encoded.includes('<'));
  assert.equal(
    JSON.parse(encoded)['@graph'][0].mainEntity.itemListElement[0].item.name,
    title,
  );
});
