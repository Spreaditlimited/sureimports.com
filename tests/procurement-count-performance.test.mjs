import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './helpers/wallet-activation-fixture.mjs';
const catalog = load('app/dashboard/procurement/constants/order-statuses.ts');
const counts = Object.fromEntries(
  catalog.PROCUREMENT_STATUS_ITEMS.map((item) => [item.countKey, 0]),
);
const { createProcurementCountLoader } = load(
  'lib/procurement/count-client.ts',
  { '@/app/dashboard/procurement/constants/order-statuses': catalog },
  { fetch: async () => Response.json(counts) },
);

test('the provider and page share a simultaneous read, but later navigation gets fresh counts', async () => {
  let calls = 0;
  const read = createProcurementCountLoader(async () => {
    calls++;
    return Response.json(counts);
  });
  const values = await Promise.all(
    Array.from({ length: 100 }, () => read('owner')),
  );
  assert.equal(calls, 1);
  assert.equal(values.length, 100);
  await read('owner');
  assert.equal(calls, 2);
});
test('different accounts never share a count request', async () => {
  const urls = [];
  const read = createProcurementCountLoader(async (url) => {
    urls.push(url);
    return Response.json(counts);
  });
  await Promise.all([read('owner'), read('another-owner')]);
  assert.equal(urls.length, 2);
  assert.notEqual(urls[0], urls[1]);
});
test('mutations can force a fresh read without an older completion clearing it', async () => {
  const resolve = [];
  const read = createProcurementCountLoader(
    () => new Promise((r) => resolve.push(r)),
  );
  const older = read('owner');
  const newer = read('owner', true);
  resolve[0](Response.json(counts));
  await older;
  assert.equal(read('owner'), newer);
  resolve[1](Response.json({ ...counts, savedOrderCount: 1 }));
  assert.equal((await newer).savedOrderCount, 1);
});
test('failed and malformed count responses can be retried', async () => {
  let calls = 0;
  const read = createProcurementCountLoader(async () => {
    calls++;
    return calls === 1
      ? Response.json({}, { status: 503 })
      : calls === 2
        ? Response.json({})
        : Response.json(counts);
  });
  await assert.rejects(read('owner'), /unavailable/);
  await assert.rejects(read('owner'), /Invalid counts/);
  assert.equal((await read('owner')).savedOrderCount, 0);
});
