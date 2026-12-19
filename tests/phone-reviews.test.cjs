const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const exportsObject = {};
vm.runInNewContext(
  ts.transpileModule(fs.readFileSync('lib/reviews/phone-reviews.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  { exports: exportsObject },
);
const { phonePurchaseReviews, phoneReviewsCopy, phoneReviewsDocument } =
  exportsObject;

test('finds phone purchases, including a combined phone and laptop review', () => {
  const reviews = [
    {
      text: 'I wanted an iPhone 13 Pro Max for photos. I reached out and ordered.',
    },
    { text: 'I got my Samsung Galaxy Fold 7 from China through Sure Imports.' },
    {
      text: 'I purchased an HP laptop and a Google Pixel 7 Pro phone together.',
    },
  ];
  assert.equal(phonePurchaseReviews(reviews).length, 3);
});
test('excludes equipment reviews that mention phones only in passing', () => {
  assert.equal(
    phonePurchaseReviews([
      {
        text: 'We ordered sanitary pad equipment. I thought the company focused mainly on phones.',
      },
      { text: 'The team explained my machinery shipment over the phone.' },
      { text: 'Consolidation and delivery of our goods went well.' },
    ]).length,
    0,
  );
});
test('keeps original wording, rating and source order, including negative phone reviews', () => {
  const first = {
    id: 'first',
    rating: 1,
    text: 'I ordered an iPhone 12. Delivery was disappointing.\nThis is my experience.',
  };
  const second = {
    id: 'second',
    rating: 5,
    text: 'I bought a phone from Sure Imports.',
  };
  const selected = phonePurchaseReviews([
    first,
    { text: 'I purchased a production machine.' },
    second,
  ]);
  assert.equal(selected.length, 2);
  assert.equal(selected[0], first);
  assert.equal(selected[1], second);
  assert.equal(selected[0].rating, 1);
});
test('returns an empty set without replacing it with unrelated reviews', () => {
  assert.equal(phonePurchaseReviews([]).length, 0);
  assert.equal(phonePurchaseReviews([{ text: '' }]).length, 0);
});
test('admin copy defaults match the component and omit the removed implementation note', () => {
  const document = require('../lib/commerce-content/defaults.json').find(
    (d) => d.key === phoneReviewsDocument,
  );
  assert.equal(document.route, '/shop');
  assert.equal(document.area, 'shop');
  assert.deepEqual(document.data, JSON.parse(JSON.stringify(phoneReviewsCopy)));
  assert.equal(document.data.heading, 'What our customers say');
  assert.ok(!Object.hasOwn(document.data, 'selectionNote'));
});
