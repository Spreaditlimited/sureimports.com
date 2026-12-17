import 'server-only';
import { createHash } from 'node:crypto';
import { cache } from 'react';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { shopSearchPatterns } from './search';
import { SHOP_PAGE_SIZE, type ShopProduct, type ShopQuery } from './discovery';
import { phoneEditorialCopy } from './phone-editorial';
import { isIphone14ProMax } from './iphone-14-pro-max';
import { isPixel9Pro, pixel9ProDuplicate256Id } from './pixel-9-pro';
import { isGalaxyS22Ultra } from './galaxy-s22-ultra';
import { isIphone13 } from './iphone-13';
import { iphone12ProGuideForName } from './iphone-12-pro';
import { canApplyIphone12ProEditorial } from './iphone-12-pro-copy';
import { selectShopMerchandising, storefrontProductIds } from './merchandising';
import { priorityTwoGuideForName } from './priority-two-guides';
import phoneCopyBaseline from './phone-copy-baseline.json';
import {
  unavailablePhoneIds,
  unavailablePhones,
} from './unavailable-phone-archive';

// Only public merchandising fields cross the server/client boundary.
export const publicProductSelect = {
  pidProduct: true,
  productName: true,
  productBrand: true,
  productPrice: true,
  productImage: true,
  productCategory: true,
  productCondition: true,
  productMOQ: true,
  productStatus: true,
  productDescription: true,
  productFeature: true,
  productSpecification: true,
  warrantyPeriod: true,
} satisfies Prisma.storeSelect;
const publicCardSelect = {
  pidProduct: true,
  productName: true,
  productBrand: true,
  productPrice: true,
  productImage: true,
  productCategory: true,
  productCondition: true,
  productMOQ: true,
  productStatus: true,
} satisfies Prisma.storeSelect;

export async function getShopMerchandising() {
  const products = await prisma.store.findMany({
    where: {
      productVisibility: true,
      pidProduct: { in: storefrontProductIds },
    },
    select: publicCardSelect,
  });
  return selectShopMerchandising(products);
}

export const getShopProduct = cache(
  async (id: string): Promise<ShopProduct | null> => {
    const archive = unavailablePhones[id];
    const product = await prisma.store.findFirst({
      where: { pidProduct: id, productVisibility: true },
      select: publicProductSelect,
    });
    if (product) {
      // A later admin edit takes precedence over this audited legacy copy.
      const baseline = (phoneCopyBaseline as Record<string, string>)[
        product.pidProduct
      ];
      const currentHash = createHash('sha256')
        .update(product.productDescription || '')
        .digest('hex');
      const legacyEditorialEligible =
        (baseline && baseline === currentHash) ||
        (isIphone14ProMax(product.productName) &&
          /One-year Sure Imports limited warranty from delivery|The iPhone 14 Pro Max gives you the 14 Pro camera system/i.test(
            product.productDescription || '',
          )) ||
        (isPixel9Pro(product.productName) &&
          /The Pixel 9 Pro puts a Pro triple-camera system|<p>Refurbished Google Pixel 9 Pro/i.test(
            product.productDescription || '',
          )) ||
        (isGalaxyS22Ultra(product.productName) &&
          /The Galaxy S22 Ultra combines a 6.8-inch display|<p>Refurbished Samsung Galaxy S22 Ultra/i.test(
            product.productDescription || '',
          )) ||
        (isIphone13(product.productName) &&
          /The iPhone 13 is a 6.1-inch iPhone|One-year Sure Imports limited warranty from delivery|<p>Refurbished iPhone 13/i.test(
            product.productDescription || '',
          )) ||
        (priorityTwoGuideForName(product.productName) &&
          /The iPhone 16 adds Camera Control|The iPhone 15 brings USB-C|The iPhone 14 Pro introduces Dynamic Island|The Pixel 8 Pro brings a 6.7-inch|The Pixel 8 is a compact|Unleash|<p>Refurbished (?:iPhone|Google Pixel)/i.test(
            product.productDescription || '',
          ));
      const editorial = (
        iphone12ProGuideForName(product.productName)
          ? canApplyIphone12ProEditorial(product)
          : legacyEditorialEligible
      )
        ? phoneEditorialCopy(product)
        : null;
      return editorial
        ? {
            ...product,
            productDescription: editorial.description,
            productFeature: editorial.features,
            productSpecification: editorial.specifications,
          }
        : product;
    }
    if (!archive) return null;
    const hiddenProduct = await prisma.store.findFirst({
      where: {
        pidProduct: id,
        productVisibility: false,
        productCategory: 'phone',
      },
      select: publicProductSelect,
    });
    if (!hiddenProduct) return null;
    return {
      ...hiddenProduct,
      productName: archive.name,
      productDescription: archive.description,
      productFeature: archive.features,
      productSpecification: archive.details,
      productPrice: null,
      productStatus: 'unavailable',
    };
  },
);

export async function getRelatedProducts(product: ShopProduct) {
  return prisma.store.findMany({
    where: {
      productVisibility: true,
      productCategory: product.productCategory,
      pidProduct: { not: product.pidProduct },
      NOT: { pidProduct: pixel9ProDuplicate256Id },
    },
    select: publicCardSelect,
    take: 4,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
}

export async function getShopListing(query: ShopQuery) {
  const where: Prisma.storeWhereInput = { productVisibility: true };
  where.NOT = { pidProduct: pixel9ProDuplicate256Id };
  if (query.category && query.category !== 'all')
    where.productCategory = query.category;
  const patterns = shopSearchPatterns(query.q);
  if (patterns.length) {
    const matches = await prisma.$queryRaw<{ id: number }[]>(Prisma.sql`
      SELECT id FROM store WHERE productVisibility = true AND
      ${Prisma.join(
        patterns.map(
          (pattern) =>
            Prisma.sql`LOWER(CONCAT_WS(' ', productName, productBrand, productCategory)) REGEXP ${pattern}`,
        ),
        ' AND ',
      )}
    `);
    where.id = { in: matches.map(({ id }) => id) };
  }
  const [products, totalCount, categories] = await Promise.all([
    prisma.store.findMany({
      where,
      select: publicCardSelect,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * SHOP_PAGE_SIZE,
      take: SHOP_PAGE_SIZE,
    }),
    prisma.store.count({ where }),
    prisma.store.findMany({
      where: { productVisibility: true },
      distinct: ['productCategory'],
      select: { productCategory: true },
      orderBy: { productCategory: 'asc' },
    }),
  ]);
  return {
    products,
    totalCount,
    categories: categories.flatMap((row) =>
      row.productCategory ? [row.productCategory] : [],
    ),
  };
}
