import { commerceData } from '@/lib/commerce-content/server';
import { storefrontSelection } from './merchandising';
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
  availableShopProductWhere,
  rankShopAlternatives,
  shopStatusAllowsOrder,
  unavailableShopProduct,
} from './product-availability';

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
  const selection = await commerceData('retail.featured', storefrontSelection);
  const ids = [
    ...new Set([
      selection.hero,
      ...selection.featured,
      ...Object.values(selection.categories),
    ]),
  ];
  const products = await prisma.store.findMany({
    where: {
      productVisibility: true,
      pidProduct: { in: ids },
    },
    select: publicCardSelect,
  });
  return selectShopMerchandising(products, selection);
}

export const getShopProduct = cache(
  async (id: string): Promise<ShopProduct | null> => {
    const row = await prisma.store.findUnique({
      where: { pidProduct: id },
      select: { ...publicProductSelect, productVisibility: true },
    });
    if (!row) return null;
    const { productVisibility, ...product } = row;
    if (
      productVisibility === true &&
      shopStatusAllowsOrder(product.productStatus)
    ) {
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
    return unavailableShopProduct(product);
  },
);

export async function getRelatedProducts(product: ShopProduct) {
  const where = {
    ...availableShopProductWhere,
    pidProduct: { notIn: [product.pidProduct, pixel9ProDuplicate256Id] },
  };
  let candidates = await prisma.store.findMany({
    where: {
      ...where,
      ...(product.productCategory
        ? { productCategory: product.productCategory }
        : {}),
    },
    select: publicCardSelect,
  });
  if (!candidates.length && product.productCategory) {
    candidates = await prisma.store.findMany({
      where,
      select: publicCardSelect,
    });
  }
  return rankShopAlternatives(product, candidates);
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
