import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
require('@next/env').loadEnvConfig(process.cwd());
const { PrismaClient, Prisma } = require('@prisma/client');

const url = new URL(process.env.DATABASE_URL);
const certificate = url.searchParams.get('sslcert');
if (certificate && !certificate.startsWith('/')) {
  url.searchParams.set('sslcert', `${process.cwd()}/${certificate.replace(/^\.\//, '')}`);
}
const db = new PrismaClient({ datasources: { db: { url: url.toString() } } });

const DONOR_ID = 'STORE1760027816130';
const NAME = 'Samsung Galaxy S24 Ultra 512GB - 2 SIMs - Refurbished';
const SUPPLIER_RMB = 3950;
const MARKUP_RMB = 500;
const apply = process.argv.includes('--apply');

const description = [
  'The Samsung Galaxy S24 Ultra combines a 6.8-inch flat Dynamic AMOLED 2X display with a built-in S Pen, 200MP main camera and 5x optical zoom. This refurbished 512GB version gives you twice the storage of our 256GB S24 Ultra listing, which is useful for large photo and video libraries, offline files and demanding apps.',
  'The supplier lists this offer as 2 SIMs. We will confirm the exact regional variant and physical SIM/eSIM configuration before fulfilment. Available colours are also confirmed with the supplier after you order.',
  'Sure Imports sources the phone from China on order. The displayed Naira price includes delivery to your address in Nigeria. A screen protector and phone case are included at no extra cost.',
].join('\n\n');
const features = [
  '6.8-inch flat Dynamic AMOLED 2X display with up to 120Hz refresh rate',
  '512GB storage and 12GB memory',
  'Built-in S Pen for notes, sketches and precise edits',
  '200MP main camera with optical image stabilisation and 5x optical zoom',
  '5,000mAh typical battery capacity',
  'Refurbished condition; supplier-listed 2 SIMs',
  'Complimentary screen protector and phone case',
  'Nigeria doorstep delivery included in the displayed price',
].join('\n');
const specifications = [
  'Model: Samsung Galaxy S24 Ultra',
  'Storage: 512GB',
  'Memory: 12GB',
  'Condition: Refurbished',
  'Display: 6.8-inch Dynamic AMOLED 2X, 3120 × 1440, up to 120Hz',
  'Rear cameras: 200MP + 50MP + 12MP + 10MP',
  'Front camera: 12MP',
  'Battery: 5,000mAh typical',
  'SIM: 2 SIMs listed by supplier; exact physical SIM/eSIM setup to be confirmed',
  'Colour: Confirm available options before ordering',
  'Source: China, procured on order',
  'Delivery destination: Customer address in Nigeria',
].join('\n');

try {
  const donor = await db.store.findUnique({ where: { pidProduct: DONOR_ID } });
  if (!donor?.productImage || !donor.productVisibility) throw Error('Visible S24 Ultra donor missing');
  const linked = await db.$queryRaw`SELECT supplierRmb, markupRmb FROM store_rmb_pricing WHERE pidProduct = ${DONOR_ID}`;
  if (Number(linked[0]?.supplierRmb) !== 3250 || Number(linked[0]?.markupRmb) !== MARKUP_RMB)
    throw Error('Samsung pricing rule changed');
  const current = await db.store.findMany({ where: { productName: NAME } });
  if (current.length) throw Error(`Listing already exists: ${current.map((row) => row.pidProduct).join(', ')}`);
  const rateRow = await db.exchange_rate.findUnique({ where: { id: 1 } });
  const rate = Number(rateRow?.exNairaToYuan);
  if (!Number.isFinite(rate) || rate <= 0) throw Error('Invalid RMB exchange rate');
  const price = new Prisma.Decimal(SUPPLIER_RMB).plus(MARKUP_RMB).times(rate).toNumber();
  console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', name: NAME, supplierRmb: SUPPLIER_RMB, markupRmb: MARKUP_RMB, ngnPerRmb: rate, priceNgn: price, condition: 'REFURBISHED', donorId: DONOR_ID }, null, 2));
  if (apply) {
    const pidProduct = `STORE${Date.now()}`;
    await db.$transaction(async (tx) => {
      const lockedRate = await tx.$queryRaw`SELECT exNairaToYuan FROM exchange_rate WHERE id = 1 FOR UPDATE`;
      if (Number(lockedRate[0]?.exNairaToYuan) !== rate) throw Error('Exchange rate changed');
      const donorNow = await tx.store.findUnique({ where: { pidProduct: DONOR_ID } });
      if (donorNow?.updatedAt?.getTime() !== donor.updatedAt?.getTime() || donorNow?.productImage !== donor.productImage)
        throw Error('Donor product changed');
      if (await tx.store.count({ where: { productName: NAME } })) throw Error('Listing created concurrently');
      await tx.store.create({ data: {
        pidProduct,
        productName: NAME,
        productSlug: 'samsung-galaxy-s24-ultra-512gb-2-sims-refurbished',
        productCategory: 'phone',
        productBrand: 'Samsung',
        productPrice: price,
        productMOQ: 1,
        productDescription: description,
        productFeature: features,
        productSpecification: specifications,
        productVisibility: true,
        productStatus: 'available',
        productImage: donor.productImage,
        productImageType: donor.productImageType,
        productImageExt: donor.productImageExt,
        productCondition: 'REFURBISHED',
        warrantyPeriod: donor.warrantyPeriod,
        createdAt: new Date(),
        updatedAt: new Date(),
      } });
      await tx.$executeRaw`INSERT INTO store_rmb_pricing (pidProduct, supplierRmb, markupRmb, source) VALUES (${pidProduct}, ${SUPPLIER_RMB}, ${MARKUP_RMB}, 's24-ultra-512-owner-price')`;
    });
    const saved = await db.store.findUnique({ where: { pidProduct } });
    const pricing = await db.$queryRaw`SELECT supplierRmb, markupRmb FROM store_rmb_pricing WHERE pidProduct = ${pidProduct}`;
    if (saved?.productPrice !== price || saved?.productCondition !== 'REFURBISHED' || !saved?.productVisibility || Number(pricing[0]?.supplierRmb) !== SUPPLIER_RMB || Number(pricing[0]?.markupRmb) !== MARKUP_RMB)
      throw Error('Saved product verification failed');
    console.log(JSON.stringify({ verified: true, pidProduct, priceNgn: saved.productPrice }));
  }
} finally {
  await db.$disconnect();
}
