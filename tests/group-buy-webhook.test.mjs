import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
process.env.NEXT_SECRET_PAYSTACK_SECRET_KEY = 'synthetic-group-buy-webhook';
const fixture = { payments: [], holds: [], fail: false };
globalThis.__groupBuyWebhook = fixture;
const source = fs.readFileSync(
  new URL('../app/api/intelligence/paystack-webhook/route.ts', import.meta.url),
  'utf8',
);
const exportsByModule = new Map(
  [
    ...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"](@\/[^'"]+)['"]/g),
  ].map((m) => [
    m[2],
    m[1]
      .split(',')
      .map((s) => s.trim().split(/\s+as\s+/)[0])
      .filter(Boolean),
  ]),
);
const inline = (s) => ({
  url: 'data:text/javascript,' + encodeURIComponent(s),
  shortCircuit: true,
});
const hooks = registerHooks({
  resolve(s, c, n) {
    if (s === 'next/server')
      return inline(
        'export const NextResponse=Response;export const after=()=>{}',
      );
    if (s === '@/lib/group-buy/store')
      return inline(
        'export const settleGroupBuyPayment=async(r,p)=>{if(globalThis.__groupBuyWebhook.fail)throw Error("fixture");globalThis.__groupBuyWebhook.payments.push({r,p});};export const holdGroupBuyDispute=async(r,e)=>globalThis.__groupBuyWebhook.holds.push({r,e});',
      );
    if (exportsByModule.has(s))
      return inline(
        exportsByModule
          .get(s)
          .map((name) => `export const ${name}=()=>{};`)
          .join(''),
      );
    return n(s, c);
  },
});
const { POST } = await import(
  '../app/api/intelligence/paystack-webhook/route.ts'
);
hooks.deregister();
async function send(payload, valid = true) {
  const body = JSON.stringify(payload),
    signature = valid
      ? crypto
          .createHmac('sha512', process.env.NEXT_SECRET_PAYSTACK_SECRET_KEY)
          .update(body)
          .digest('hex')
      : 'forged';
  return POST(
    new Request('https://sureimports.test/api/webhooks/paystack', {
      method: 'POST',
      headers: { 'x-paystack-signature': signature },
      body,
    }),
  );
}
const payload = {
  event: 'charge.success',
  data: {
    reference: 'GB_fixture',
    status: 'success',
    amount: 1250000,
    currency: 'NGN',
  },
};
test('Group Buy webhook rejects forged signatures before settlement', async () => {
  assert.equal((await send(payload, false)).status, 401);
  assert.equal(fixture.payments.length, 0);
});
test('A signed Group Buy payment reaches its own settlement and failures are retryable', async () => {
  assert.equal((await send(payload)).status, 200);
  assert.equal(fixture.payments[0].r, 'GB_fixture');
  fixture.fail = true;
  assert.equal((await send(payload)).status, 503);
  fixture.fail = false;
});
test('Signed disputes hold the group batch for finance review', async () => {
  assert.equal(
    (
      await send({
        event: 'charge.dispute.create',
        data: { transaction: { reference: 'GB_fixture' } },
      })
    ).status,
    200,
  );
  assert.equal(fixture.holds[0].r, 'GB_fixture');
});
