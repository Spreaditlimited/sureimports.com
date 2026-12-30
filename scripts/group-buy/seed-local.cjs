require('./local-db.cjs');
const { PrismaClient } = require('@prisma/client'),
  db = new PrismaClient(),
  fs = require('fs'),
  { randomUUID } = require('crypto'),
  bcrypt = require('bcryptjs');
(async () => {
  const account = 'GROUP_BUY_PREVIEW_USER';
  await db.users.upsert({
    where: { pidUser: account },
    create: {
      pidUser: account,
      userEmail: 'group-buy-preview@example.invalid',
      userFirstname: 'Ada',
      userLastname: 'Preview',
      userStatus: 'AL1',
      userCid: 'VERIFIED',
      country: 'Nigeria',
      userPassword: await bcrypt.hash('Local-group-buy-preview-2027!', 8),
    },
    update: { country: 'Nigeria', userStatus: 'AL1', userCid: 'VERIFIED' },
  });
  await db.admin.upsert({
    where: { pidUser: 'GROUP_BUY_PREVIEW_ADMIN' },
    create: {
      pidUser: 'GROUP_BUY_PREVIEW_ADMIN',
      userEmail: 'group-buy-admin@example.invalid',
      userFirstname: 'Group Buy',
      userLastname: 'Preview',
      userStatus: 'L1',
      userCid: 'VERIFIED',
      userPassword: await bcrypt.hash('Local-group-buy-preview-2027!', 8),
    },
    update: {},
  });
  await db.$executeRaw`UPDATE group_buy_settings SET enabled=TRUE WHERE id=1`;
  const products = await db.store
    .findMany({ take: 10, select: { productName: true, productImage: true } })
    .catch(() => []);
  const existingImage = products
    .map((p) => p.productImage)
    .find(
      (v) =>
        typeof v === 'string' && v.startsWith('https://res.cloudinary.com/'),
    );
  console.log({ hasExistingProductImage: !!existingImage });
  // Local synthetic campaign; never an advertised supplier price or live offer.
  const image =
    existingImage ||
    'https://res.cloudinary.com/dbrt0sxxq/image/upload/v1721157964/sureimports/logo.png';
  const id = 'ac97af60-9ab4-4ce7-b76f-97cd8f41b8e1';
  await db.$executeRaw`INSERT IGNORE INTO group_buy_campaigns(id,slug,title,summary,description,imageUrl,specifications,variants,unitPriceMinor,minimumQuantity,maximumQuantity,minimumPerOrder,quantityStep,closesAt,quoteValidUntil,arrivalFrom,arrivalTo,shippingMethod,visibility,supplierUrl,costingNotes,status,createdBy,publishedAt) VALUES(${id},'preview-buy-together','Preview: a shared gadget buy','A demonstration of one inclusive price, a shared paid target and a simple journey to Lagos.','This is a synthetic local demonstration. It is not a real supplier offer or a price commitment. Use it to explore the campaign, checkout and customer dashboard.',${image},'Demonstration options only. No real order will be placed.','["Standard"]',1250000,500,2000,50,50,DATE_ADD(NOW(3),INTERVAL 7 DAY),DATE_ADD(NOW(3),INTERVAL 8 DAY),'2027-02-01','2027-03-01','SEA','PUBLIC','https://example.com/preview','LOCAL SAMPLE ONLY. Final price and supplier verification are illustrative.','OPEN','GROUP_BUY_PREVIEW_ADMIN',NOW(3))`;
  const suggestion = '8fa1cc6f-c562-4e51-9d62-4ca44e272bbc';
  await db.$executeRaw`INSERT IGNORE INTO group_buy_suggestions(id,pidUser,title,productUrl,description,status) VALUES(${suggestion},${account},'Rechargeable desk fans','https://example.com/preview-fan','A portable fan for desks, small shops and warm evenings. Could we find one with a good battery and reliable charging?','VISIBLE')`;
  await db.$executeRaw`INSERT IGNORE INTO group_buy_support(suggestionId,pidUser,quantity) VALUES(${suggestion},${account},50)`;
  fs.mkdirSync('.local/group-buy', { recursive: true });
  fs.writeFileSync(
    '.local/group-buy/preview.json',
    JSON.stringify(
      {
        user: 'group-buy-preview@example.invalid',
        admin: 'group-buy-admin@example.invalid',
        password: 'Local-group-buy-preview-2027!',
        campaignId: id,
      },
      null,
      2,
    ),
    { mode: 0o600 },
  );
  console.log('Synthetic Group Buy preview ready. Production unchanged.');
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
