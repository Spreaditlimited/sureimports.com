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
  const connection = await client.checkConnection();
  assert.equal(connection.authenticated, true);
  const ref = 'QA_FEZ_LIVE_QUOTE_PREVIEW',
    product = 'QA_FEZ_LIVE_QUOTE_LAPTOP';
  await db.users.upsert({
    where: { pidUser: 'QA_FEZ_CUSTOMER' },
    update: {},
    create: {
      pidUser: 'QA_FEZ_CUSTOMER',
      userEmail: 'fez-local-preview@example.test',
      userFirstname: 'Local',
      userLastname: 'Delivery Preview',
    },
  });
  await db.store.upsert({
    where: { pidProduct: product },
    update: {},
    create: {
      pidProduct: product,
      productName: 'Local QA delivery laptop — not a customer order',
      productCategory: 'laptop',
    },
  });
  await db.store_sales.upsert({
    where: { pidStore: ref },
    update: {},
    create: {
      pidStore: ref,
      pidProduct: product,
      pidUser: 'QA_FEZ_CUSTOMER',
      product_name: 'Local QA delivery laptop — not a customer order',
      unit_price: '100000',
      total_price: '100000',
      quantity: '1',
      status: 'DELIVERED',
    },
  });
  let [job] =
    await db.$queryRaw`SELECT id,status FROM shop_fez_jobs WHERE orderId=${ref} AND activeKey=${ref}`;
  if (!job) {
    const pickup = {
      name: source.FEZ_RETURN_CONTACT_NAME,
      phone: source.FEZ_RETURN_CONTACT_PHONE,
      email: source.FEZ_RETURN_CONTACT_EMAIL,
      address: source.FEZ_RETURN_ADDRESS,
      city: source.FEZ_RETURN_CITY,
      state: source.FEZ_RETURN_STATE,
    };
    const result = await shopDeliveryStore(db, source).change(
      ref,
      'QA_FEZ_ADMIN',
      false,
      {
        action: 'quote',
        requestKey: crypto.randomUUID(),
        parcel: {
          pickup,
          recipient: {
            name: 'Local QA recipient',
            phone: '08000000000',
            email: '',
            address: 'Synthetic preview address, not a real delivery',
            city: 'Ikeja',
            state: 'Lagos',
          },
          weightKg: 1,
          valueNaira: '100000',
          description: 'Local preview rate lookup only — not for shipment',
          instructions: '',
        },
      },
    );
    job = { id: result.id };
  }
  await processShopFezJobs(db, { source, client, jobId: job.id });
  const [done] =
    await db.$queryRaw`SELECT status,quoteTotalMinor FROM shop_fez_jobs WHERE id=${job.id}`;
  assert.equal(done.status, 'QUOTED');
  console.log(
    JSON.stringify({
      authenticated: connection.authenticated,
      environment: connection.environment,
      previewOrder: ref,
      quoteNaira: Number(done.quoteTotalMinor) / 100,
      createdShipments: 0,
      carrierCharges: 0,
      requestData:
        'Authentication and state/weight rate lookup only; recipient details were not sent',
    }),
  );
})()
  .catch((e) => {
    console.error(e.code || e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
