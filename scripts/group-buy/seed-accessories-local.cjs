// Preview concepts only. The guarded connection never uses the production database.
require('./local-db.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { PrismaClient } = require('@prisma/client');
if (process.env.NODE_ENV === 'production' || process.env.VERCEL)
  throw Error('This catalogue is only for the isolated local preview.');
const products = [
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb001',
    slug: 'powerbank',
    title: 'USB-C power bank',
    description:
      'Keep your phone topped up while commuting, travelling or working away from a socket. A compact USB-C backup for everyday carry.',
    reason:
      'Phone power is an everyday need. A shared order could help us secure a better-quality model at a sensible price, with usable capacity and charging performance checked before we offer it.',
  },
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb002',
    slug: 'charger',
    title: 'Fast charger & braided cable',
    description:
      'One charging kit for your desk, bedside or travel bag: a compact wall charger paired with a durable braided USB-C cable.',
    reason:
      'A good phone deserves a reliable charger. Buying the kit together lets us focus on electrical quality, cable durability and confirmed compatibility instead of impressive wattage printed on a box.',
  },
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb003',
    slug: 'microphone',
    title: 'Wireless microphone kit',
    description:
      'Put speech at the heart of your product videos, interviews and tutorials. A compact two-person microphone kit for filming with a compatible phone.',
    reason:
      'Clear speech can make a useful video easier to watch. This could suit business owners and creators who film with their phones; connector support and real recording quality will decide the model.',
  },
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb004',
    slug: 'tripod',
    title: 'Adjustable phone tripod',
    description:
      'Give your videos a steadier view. An adjustable phone tripod for product demonstrations, video calls and hands-free recording.',
    reason:
      'Sellers, teachers and creators all benefit from a steady shot. A shared purchase could bring a sturdier option within reach, without the wobble that makes a cheap stand frustrating to use.',
  },
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb005',
    slug: 'car-holder',
    title: 'Dashboard phone holder',
    description:
      'Keep navigation in view with a dashboard phone holder. An adjustable arm and padded clamps help position a compatible phone before you drive.',
    reason:
      'The useful part is the grip, not the number of moving parts. We want a mount that stays put over bumps and fits the intended phone sizes, with heat and mounting-surface limitations made clear.',
  },
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb006',
    slug: 'wireless-charger',
    title: 'Magnetic charging stand',
    description:
      'A tidy home for your compatible phone while it charges. Keep the screen upright on a desk or bedside table, with the cable tucked behind.',
    reason:
      'It combines charging with a useful viewing angle. We’ll check the supported phone models, charging standard, required power adapter and temperature behaviour; magnetic attachment alone does not promise fast charging.',
  },
  {
    id: '5cbab79d-504e-4b2e-8fde-a83c9d5bb007',
    slug: 'case-protector',
    title: 'Case & glass protector bundle',
    description:
      'Protect the phone you use every day. A clear case and separate glass screen protector, grouped by exact model for the right fit.',
    reason:
      'These are accessories people often need together. Grouping interest by phone model could make a shared order practical while helping us choose a better fit and finish than a random universal bundle.',
  },
];
const db = new PrismaClient();
(async () => {
  for (const p of products)
    if (
      !fs.existsSync(
        path.join('public/images/group-buy-preview', p.slug + '-cutout.png'),
      )
    )
      throw Error('Missing preview product image: ' + p.slug);
  if (
    !(await db.users.findUnique({
      where: { pidUser: 'GROUP_BUY_PREVIEW_USER' },
      select: { pidUser: true },
    }))
  )
    throw Error(
      'Run seed-local.cjs first to prepare the synthetic review accounts.',
    );
  const before =
    await db.$queryRaw`SELECT * FROM group_buy_suggestions WHERE pidUser='GROUP_BUY_PREVIEW_USER'`;
  fs.mkdirSync('.local/group-buy', { recursive: true });
  const backup = '.local/group-buy/accessory-preview-before.json';
  if (!fs.existsSync(backup))
    fs.writeFileSync(backup, JSON.stringify(before, null, 2), { mode: 0o600 });
  await db.$transaction(async (tx) => {
    for (const p of products) {
      const description =
        p.description + '\n\nWhy we’re considering it\n' + p.reason;
      const image =
        'http://localhost:3034/images/group-buy-preview/' +
        p.slug +
        '-cutout.png';
      const url = 'https://example.invalid/group-buy-preview/' + p.slug;
      await tx.$executeRaw`INSERT INTO group_buy_suggestions(id,pidUser,title,productUrl,description,imageUrl,status,adminNote) VALUES(${p.id},'GROUP_BUY_PREVIEW_USER',${p.title},${url},${description},${image},'VISIBLE','LOCAL CONCEPT ONLY. Illustrative image; supplier, specification and pricing are unconfirmed.') ON DUPLICATE KEY UPDATE title=VALUES(title),description=VALUES(description),imageUrl=VALUES(imageUrl),updatedAt=NOW(3)`;
    }
  });
  console.log(
    JSON.stringify({
      accessoryConcepts: products.length,
      syntheticVotesAdded: 0,
      realOffersCreated: 0,
      productionWrites: 0,
    }),
  );
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
