// Only authentication and rate lookup are permitted. This script cannot create a carrier order.
const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict'),
  crypto = require('crypto');
const root = path.resolve(__dirname, '..'),
  ts = require(root + '/node_modules/typescript');
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    f,
  );
const source = {
  ...process.env,
  FEZ_DELIVERIES_ENABLED: '1',
  FEZ_DELIVERY_BOOKING_ENABLED: '0',
};
const current = new URL(process.env.DATABASE_URL);
if (
  current.hostname !== '195.35.29.41' ||
  current.port !== '3308' ||
  current.pathname !== '/sureimports'
)
  throw Error(
    'Expected main production configuration, but writes must use isolated preview',
  );
const line = fs
  .readFileSync(root + '/.env.development.local', 'utf8')
  .split('\n')
  .find((l) => l.startsWith('DATABASE_URL='));
const local = new URL(
  line.slice('DATABASE_URL='.length).replace(/^['"]|['"]$/g, ''),
);
if (
  local.hostname !== '127.0.0.1' ||
  local.port !== '13317' ||
  local.pathname !== '/sureimports_cms_preview'
)
  throw Error('Local preview only');
process.env.DATABASE_URL = local.toString();
const { PrismaClient } = require(root + '/node_modules/@prisma/client'),
  db = new PrismaClient();
const { createFezClient } = require(root + '/lib/fez/client.ts'),
  { shopDeliveryStore } = require(root + '/lib/fez/shop-store.ts'),
  { processShopFezJobs } = require(root + '/lib/fez/shop-worker.ts');
const guardedFetch = (url, init) => {
  const p = new URL(String(url));
  if (!['/v1/user/authenticate', '/v1/order/cost'].includes(p.pathname))
    throw Error('Only authentication and rates are allowed');
  return fetch(url, init);
};
const client = createFezClient(source, guardedFetch, 'shop');
(async () => {
  const until = Date.now() + 20 * 60000;
  console.log(
    'Local quote-only worker ready. Shipment creation endpoints are blocked.',
  );
  while (Date.now() < until) {
    const [j] =
      await db.$queryRaw`SELECT id FROM shop_fez_jobs WHERE status='QUOTE_QUEUED' AND availableAt<=NOW(3) ORDER BY createdAt LIMIT 1`;
    if (j) {
      await processShopFezJobs(db, { source, client, jobId: j.id });
      console.log('Processed local quote request ' + j.id);
    }
    await new Promise((r) => setTimeout(r, 2500));
  }
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
