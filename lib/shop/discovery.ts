import { cleanProductCopy } from './product-copy';
import { iphone12ProGuideForName, iphone12ProStorage } from './iphone-12-pro';
import {
  iphone14ProMaxStorage,
  iphone14ProMaxVariantGuides,
  isIphone14ProMax,
} from './iphone-14-pro-max';
import {
  isPixel9Pro,
  pixel9ProStorage,
  pixel9ProVariantGuides,
} from './pixel-9-pro';
import { galaxyS22UltraGuide, isGalaxyS22Ultra } from './galaxy-s22-ultra';
import {
  iphone13Storage,
  iphone13VariantGuides,
  isIphone13,
} from './iphone-13';
import {
  priorityTwoGuideForName,
  priorityTwoStorage,
} from './priority-two-guides';

export const SHOP_ORIGIN = 'https://www.sureimports.com';
export const SHOP_PAGE_SIZE = 24;

export const shopCategories = [
  {
    slug: 'phones',
    value: 'phone',
    name: 'Phones',
    description:
      'Compare iPhone and Samsung models, storage, SIM configuration and condition. Check the specifications and warranty for the exact device before ordering.',
  },
  {
    slug: 'laptops',
    value: 'laptop',
    name: 'Laptops',
    description:
      'Compare laptops by processor, memory, storage and condition. Review the listed specifications and minimum order quantity for work, school or resale.',
  },
  {
    slug: 'watches',
    value: 'watch',
    name: 'Watches',
    description:
      'Browse watches and compare the specifications, condition and listed price of each model. Confirm phone compatibility and included accessories before ordering.',
  },
] as const;

export type ShopQuery = { q: string; category: string; page: number };
export type ShopSearchParams = Record<string, string | string[] | undefined>;
export function parseShopQuery(
  params: ShopSearchParams,
  category = '',
): ShopQuery {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const rawPage = first(params.page) || '1';
  return {
    q: (first(params.q) || first(params.search) || '').trim().slice(0, 120),
    category: category || first(params.category) || '',
    page:
      /^\d+$/.test(rawPage) &&
      Number(rawPage) > 0 &&
      Number.isSafeInteger(Number(rawPage))
        ? Number(rawPage)
        : 1,
  };
}
export function shopListingHref(query: ShopQuery) {
  const category = shopCategories.find((c) => c.value === query.category);
  const path = category ? `/shop/category/${category.slug}` : '/shop';
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category && !category) params.set('category', query.category);
  if (query.page > 1) params.set('page', String(query.page));
  return `${path}${params.size ? `?${params}` : ''}`;
}

export type ShopProduct = {
  pidProduct: string;
  productName: string | null;
  productBrand: string | null;
  productPrice: number | null;
  productImage: string | null;
  productCategory: string | null;
  productCondition: string | null;
  productMOQ: number | null;
  productStatus: string | null;
  productDescription: string | null;
  productFeature: string | null;
  productSpecification: string | null;
  warrantyPeriod: string | null;
};
export type ShopCardProduct = Pick<
  ShopProduct,
  | 'pidProduct'
  | 'productName'
  | 'productBrand'
  | 'productPrice'
  | 'productImage'
  | 'productCategory'
  | 'productCondition'
  | 'productMOQ'
  | 'productStatus'
>;
export const shopProductUrl = (id: string) =>
  `${SHOP_ORIGIN}/shop/${encodeURIComponent(id)}`;
export function productDescription(product: ShopProduct) {
  const iphone12Guide = iphone12ProGuideForName(product.productName);
  if (iphone12Guide)
    return iphone12Guide.variants[iphone12ProStorage(product.productName)].meta;
  if (isIphone13(product.productName)) {
    const guide = iphone13VariantGuides[iphone13Storage(product.productName)];
    if (guide) return guide.meta;
  }
  if (isIphone14ProMax(product.productName)) {
    const guide =
      iphone14ProMaxVariantGuides[iphone14ProMaxStorage(product.productName)];
    if (guide) return guide.meta;
  }
  if (isPixel9Pro(product.productName)) {
    const guide = pixel9ProVariantGuides[pixel9ProStorage(product.productName)];
    if (guide) return guide.meta;
  }
  if (isGalaxyS22Ultra(product.productName)) return galaxyS22UltraGuide.meta;
  const priorityGuide = priorityTwoGuideForName(product.productName);
  if (priorityGuide) {
    const variant =
      priorityGuide.variants[priorityTwoStorage(product.productName)];
    if (variant) return variant.meta;
  }
  return cleanProductCopy(
    product.productDescription ||
      `Compare specifications, condition and pricing for ${product.productName || 'this product'} from Sure Imports. Review order quantity, shipping and warranty details before buying.`,
  )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 170);
}
export function productAvailability(status: string | null) {
  if (status === 'unavailable') return 'https://schema.org/OutOfStock';
  // An orderable item is sourced from China after purchase; it is not held
  // as ready-to-ship inventory. Do not label it InStock without a verified
  // fulfilment promise for the exact item.
  return undefined;
}
export function productConditionLabel(
  product: Pick<ShopProduct, 'productName' | 'productCondition'>,
) {
  if (
    product.productCondition === 'REFURBISHED' ||
    /refurbished/i.test(product.productName || '')
  )
    return 'Refurbished';
  if (product.productCondition === 'BRAND_NEW') return 'Brand new';
  if (product.productCondition === 'PRE_OWNED') return 'Pre-owned';
  if (product.productCondition === 'OPEN_BOX') return 'Open box';
  return 'Condition to be confirmed';
}
export function shopProductSchema(product: ShopProduct, image?: string) {
  const url = shopProductUrl(product.pidProduct);
  const price = product.productPrice;
  const common = {
    name: product.productName,
    description: productDescription(product),
    url,
    ...(image ? { image: [image] } : {}),
  };
  if (
    typeof price !== 'number' ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !image
  ) {
    return { '@type': 'WebPage', '@id': `${url}#webpage`, ...common };
  }
  const condition =
    productConditionLabel(product) === 'Refurbished'
      ? 'https://schema.org/RefurbishedCondition'
      : product.productCondition === 'BRAND_NEW'
        ? 'https://schema.org/NewCondition'
        : product.productCondition === 'PRE_OWNED'
          ? 'https://schema.org/UsedCondition'
          : undefined;
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    ...common,
    sku: product.pidProduct,
    ...(product.productBrand
      ? { brand: { '@type': 'Brand', name: product.productBrand } }
      : {}),
    category: product.productCategory,
    ...(condition ? { itemCondition: condition } : {}),
    offers: {
      '@type': 'Offer',
      url,
      price,
      priceCurrency: 'NGN',
      eligibleRegion: { '@type': 'Country', name: 'Nigeria' },
      ...(condition ? { itemCondition: condition } : {}),
      ...(productAvailability(product.productStatus)
        ? { availability: productAvailability(product.productStatus) }
        : {}),
      ...(product.productMOQ && product.productMOQ > 1
        ? {
            eligibleQuantity: {
              '@type': 'QuantitativeValue',
              minValue: product.productMOQ,
            },
          }
        : {}),
      seller: {
        '@type': 'Organization',
        '@id': `${SHOP_ORIGIN}/#organization`,
        name: 'Sure Imports',
        url: SHOP_ORIGIN,
      },
    },
  };
}
