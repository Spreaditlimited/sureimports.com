// Guarded integration check: never connects to production and sends no email.
require('../scripts/group-buy/local-db.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const {
  PrismaClient,
} = require('../../admin.sureimports.com/node_modules/@prisma/client');
const db = new PrismaClient();
const prefix = 'QA_DOMESTIC_';
function load(file) {
  const result = {};
  new Function(
    'exports',
    'require',
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(result, (id) =>
    id === '@/lib/prisma'
      ? { prisma: db }
      : id === '@/lib/jwt'
        ? { verifyToken: () => null }
        : id === 'next/headers'
          ? { cookies: async () => ({ get: () => null }) }
          : id.startsWith('.')
            ? load(path.resolve(path.dirname(file), id + '.ts'))
            : require(id),
  );
  return result;
}
const { saveDomesticDelivery, readDomesticDelivery } = load(
  'lib/procurement/domesticDeliveryStore.ts',
);
const { domesticDeliverySummary } = load('lib/procurement/domesticDelivery.ts');
const { ensureOperations } = load(
  '../admin.sureimports.com/lib/procurement/operations-store.ts',
);
async function cleanup() {
  await db.procurement_order_merge_sources.deleteMany({
    where: { sourceOrderId: { startsWith: prefix } },
  });
  await db.procurement_order_merges.deleteMany({
    where: { targetOrderId: { startsWith: prefix } },
  });
  await db.$executeRaw`DELETE FROM procurement_operations WHERE pidOrder LIKE 'QA_DOMESTIC_%'`;
  await db.products.deleteMany({ where: { pidOrder: { startsWith: prefix } } });
  await db.orders.deleteMany({ where: { pidOrder: { startsWith: prefix } } });
  await db.users.deleteMany({ where: { pidUser: prefix + 'USER' } });
}
async function main() {
  await cleanup();
  await db.users.create({
    data: {
      pidUser: prefix + 'USER',
      userEmail: 'domestic-qa@example.invalid',
    },
  });
  const id = prefix + 'ORDER';
  await db.orders.create({
    data: {
      pidOrder: id,
      pidUser: prefix + 'USER',
      status: 'saved',
      currencyType: 'CNY',
      exchangeRate1: '1610',
      exchangeRate2: '8',
      exchangeRate3: '230',
      productPricingVersion: 2,
      orderShippingCost: '15',
      orderTotalCost: '100',
      updatedAt: new Date('2026-01-01'),
    },
  });
  const nigeria = await db.country.findFirst({
    where: { countryName: 'Nigeria' },
  });
  assert(nigeria, 'Nigeria fixture country must exist');
  await db.orders.update({
    where: { pidOrder: id },
    data: { destinationCountry: nigeria.pidCountry },
  });
  const product = {
    pidProduct: prefix + 'P1',
    pidOrder: id,
    productName: 'QA only',
    productQuantity: 60,
    productPrice: 10,
  };
  await db.$transaction(async (tx) => {
    await tx.products.create({ data: product });
    await saveDomesticDelivery(tx, id, 'CNY', [
      { pidProduct: product.pidProduct, amount: '35' },
    ]);
  });
  let doc = await readDomesticDelivery(db, id);
  assert.equal(doc.currency, 'CNY');
  assert.equal(domesticDeliverySummary([product], doc, 'CNY', 8).usd, 4.375);
  assert(
    (await db.orders.findUnique({ where: { pidOrder: id } })).updatedAt >
      new Date('2026-01-01'),
  );
  await db.$transaction((tx) =>
    saveDomesticDelivery(tx, id, 'CNY', [
      { pidProduct: product.pidProduct, amount: '0' },
    ]),
  );
  assert.equal(
    (await readDomesticDelivery(db, id)).costs[product.pidProduct],
    '0.00',
  );
  await assert.rejects(
    db.$transaction((tx) =>
      saveDomesticDelivery(tx, id, 'USD', [
        { pidProduct: product.pidProduct, amount: '5' },
      ]),
    ),
  );
  await assert.rejects(
    db.$transaction(async (tx) => {
      await tx.products.update({
        where: { pidProduct: product.pidProduct },
        data: { productName: 'Must roll back' },
      });
      await saveDomesticDelivery(tx, id, 'CNY', [
        { pidProduct: product.pidProduct, amount: '-1' },
      ]);
    }),
  );
  assert.equal(
    (
      await db.products.findUnique({
        where: { pidProduct: product.pidProduct },
      })
    ).productName,
    'QA only',
  );
  await db.$transaction((tx) =>
    saveDomesticDelivery(tx, id, 'CNY', [
      { pidProduct: product.pidProduct, amount: '' },
    ]),
  );
  assert.equal(
    domesticDeliverySummary(
      [product],
      await readDomesticDelivery(db, id),
      'CNY',
      8,
    ).complete,
    false,
  );
  assert.equal(
    domesticDeliverySummary(
      [product],
      await readDomesticDelivery(db, id),
      'CNY',
      8,
    ).total,
    '0.00',
  );
  await db.$transaction((tx) =>
    saveDomesticDelivery(tx, id, 'CNY', [
      { pidProduct: product.pidProduct, amount: '14' },
    ]),
  );
  await db.orders.update({
    where: { pidOrder: id },
    data: { status: 'approved' },
  });
  await assert.rejects(
    db.$transaction((tx) =>
      saveDomesticDelivery(tx, id, 'CNY', [
        { pidProduct: product.pidProduct, amount: '200' },
      ]),
    ),
  );
  assert.equal(
    (await readDomesticDelivery(db, id)).costs[product.pidProduct],
    '14.00',
  );
  const operations = await db.$transaction((tx) => ensureOperations(tx, id));
  assert.equal(operations.data.original.domesticEstimateUsd, '2.0000');
  await db.$executeRaw`UPDATE procurement_domestic_delivery SET data=JSON_SET(data,'$.costs.QA_DOMESTIC_P1','999.00') WHERE pidOrder=${id}`;
  const retained = await db.$transaction((tx) => ensureOperations(tx, id));
  assert.equal(retained.data.original.domesticEstimateUsd, '2.0000');
  await db.$executeRaw`DELETE FROM procurement_operations WHERE pidOrder=${id}`;
  await db.products.deleteMany({ where: { pidOrder: id } });
  await db.orders.delete({ where: { pidOrder: id } });
  assert.equal(await readDomesticDelivery(db, id), null);
  const { mergeSavedOrders } = load('lib/procurement/assistance.ts');
  const names = ['A', 'B', 'UNKNOWN', 'USD'].map((name) => prefix + name);
  for (const name of names) {
    const currency = name.endsWith('USD') ? 'USD' : 'CNY';
    await db.orders.create({
      data: {
        pidOrder: name,
        pidUser: prefix + 'USER',
        status: 'saved',
        currencyType: currency,
      },
    });
    await db.products.create({
      data: {
        pidProduct: name + '_P',
        pidOrder: name,
        productQuantity: 50,
        productPrice: 10,
      },
    });
    await db.$transaction((tx) =>
      saveDomesticDelivery(tx, name, currency, [
        {
          pidProduct: name + '_P',
          amount: name.endsWith('A')
            ? '20'
            : name.endsWith('UNKNOWN')
              ? ''
              : '0',
        },
      ]),
    );
  }
  const input = {
    pidUser: prefix + 'USER',
    targetOrderId: names[0],
    actorType: 'USER',
    actorPid: prefix + 'USER',
    orderIds: names.slice(0, 2),
    idempotencyKey: prefix + 'MERGE1',
  };
  const merged = await mergeSavedOrders(input);
  assert.equal((await mergeSavedOrders(input)).pidMerge, merged.pidMerge);
  let products = await db.products.findMany({ where: { pidOrder: names[0] } });
  assert.equal(products.length, 2);
  assert.equal(
    domesticDeliverySummary(
      products,
      await readDomesticDelivery(db, names[0]),
      'CNY',
      8,
    ).total,
    '20.00',
  );
  await mergeSavedOrders({
    ...input,
    orderIds: [names[0], names[2]],
    idempotencyKey: prefix + 'MERGE2',
  });
  products = await db.products.findMany({ where: { pidOrder: names[0] } });
  const summary = domesticDeliverySummary(
    products,
    await readDomesticDelivery(db, names[0]),
    'CNY',
    8,
  );
  assert.equal(summary.total, '20.00');
  assert.equal(summary.complete, false);
  await assert.rejects(
    mergeSavedOrders({
      ...input,
      orderIds: [names[0], names[3]],
      idempotencyKey: prefix + 'MIXED',
    }),
    /different/,
  );
  assert.equal(
    (await db.products.findMany({ where: { pidOrder: names[3] } })).length,
    1,
  );
  console.log(
    'PASS: merging preserves charges and unknowns once, retries are idempotent, mixed-currency merges fail without moving products',
  );
  console.log(
    'PASS: atomic writes/rollback, zero, single currency, paid-order lock, checkout timestamp, buyer snapshot preservation, cascade cleanup',
  );
}
main()
  .finally(async () => {
    await cleanup();
    await db.$disconnect();
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
