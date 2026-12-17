import 'server-only';
import { cache } from 'react';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { shopSearchPatterns } from './search';
import { SHOP_PAGE_SIZE, type ShopProduct, type ShopQuery } from './discovery';
import { productSalesCopy } from './sales-copy';
import { pixel9ProDuplicate256Id } from './pixel-9-pro';
import { selectShopMerchandising, storefrontProductIds } from './merchandising';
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
      const salesCopy = productSalesCopy(product);
      return salesCopy
        ? {
            ...product,
            productCondition:
              salesCopy.condition === 'Refurbished'
                ? 'REFURBISHED'
                : product.productCondition,
            productDescription: salesCopy.description,
            productFeature: salesCopy.features,
            productSpecification: salesCopy.specifications,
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
