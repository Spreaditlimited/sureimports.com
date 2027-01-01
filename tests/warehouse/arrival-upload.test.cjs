const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
const moduleExports = {};
new Function(
  'exports',
  ts.transpileModule(fs.readFileSync('lib/warehouse/arrival.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
)(moduleExports);
const { saveArrivalWithPhotos } = moduleExports;
test('arrival details are saved before its photos, with the returned receipt identity', async () => {
  const calls = [];
  const result = await saveArrivalWithPhotos({
    files: ['first', 'second'],
    saveDetails: async () => {
      calls.push('details');
      return 'arrival-1';
    },
    uploadPhoto: async (id, file) => {
      assert.equal(id, 'arrival-1');
      calls.push(file);
    },
  });
  assert.deepEqual(calls, ['details', 'first', 'second']);
  assert.deepEqual(result, { receiptId: 'arrival-1', uploaded: 2 });
});
test('partial photo failure retains the receipt and resumes remaining uploads without another arrival', async () => {
  let saves = 0;
  const uploaded = [];
  const first = await saveArrivalWithPhotos({
    files: ['one', 'two', 'three'],
    saveDetails: async () => {
      saves++;
      return 'arrival-1';
    },
    uploadPhoto: async (id, file) => {
      if (file === 'two') throw Error('Photo transfer interrupted');
      uploaded.push(file);
    },
  });
  assert.equal(first.receiptId, 'arrival-1');
  assert.equal(first.uploaded, 1);
  assert.match(first.error, /interrupted/);
  const retry = await saveArrivalWithPhotos({
    receiptId: first.receiptId,
    resume: true,
    files: ['two', 'three'],
    saveDetails: async () => {
      saves++;
      throw Error('Do not create a duplicate');
    },
    uploadPhoto: async (id, file) => {
      assert.equal(id, 'arrival-1');
      uploaded.push(file);
    },
  });
  assert.equal(retry.error, undefined);
  assert.equal(saves, 1);
  assert.deepEqual(uploaded, ['one', 'two', 'three']);
});
test('failed receipt creation never uploads photos', async () => {
  let uploads = 0;
  const result = await saveArrivalWithPhotos({
    files: ['one'],
    saveDetails: async () => {
      throw Error('Stale order');
    },
    uploadPhoto: async () => uploads++,
  });
  assert.equal(result.receiptId, undefined);
  assert.equal(result.uploaded, 0);
  assert.match(result.error, /Stale/);
  assert.equal(uploads, 0);
});
test('a failed edit of an existing arrival does not enable photo-only resume', async () => {
  let uploads = 0;
  const result = await saveArrivalWithPhotos({
    receiptId: 'existing-arrival',
    files: ['one'],
    saveDetails: async () => {
      throw Error('The arrival changed');
    },
    uploadPhoto: async () => uploads++,
  });
  assert.equal(result.receiptId, undefined);
  assert.equal(uploads, 0);
  assert.match(result.error, /changed/);
});
