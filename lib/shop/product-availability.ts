import type { ShopCardProduct, ShopProduct } from './discovery';

export const unavailableProductMessage = 'Not available at the moment';

export function shopStatusAllowsOrder(status: string | null | undefined) {
  return ['', 'available'].includes((status || '').trim().toLowerCase());
}

export const availableShopProductWhere = {
  productVisibility: true,
  productPrice: { gt: 0 },
  OR: [
    { productStatus: null },
    { productStatus: '' },
    { productStatus: 'available' },
  ],
};

/** No historical price, sales promises or unpublished draft copy leaves here. */
export function unavailableShopProduct(product: ShopProduct): ShopProduct {
  const privateDraft = ['paused', 'draft'].includes(
    (product.productStatus || '').trim().toLowerCase(),
  );
  return {
    pidProduct: product.pidProduct,
    productName: privateDraft ? 'Product unavailable' : product.productName,
    productBrand: privateDraft ? null : product.productBrand,
    productCategory: product.productCategory,
    productImage: privateDraft ? null : product.productImage,
    productCondition: privateDraft ? null : product.productCondition,
    productStatus: 'unavailable',
    productPrice: null,
    productMOQ: null,
    productDescription: null,
    productFeature: null,
    productSpecification: null,
    warrantyPeriod: null,
  };
}

function productFamily(product: ShopCardProduct) {
  const name = (product.productName || '').trim();
  const normal = (value: string) => value.toLowerCase().replace(/\s+/g, ' ');
  if (product.productCategory === 'watch') {
    if (/\bSE\b/i.test(name)) return 'apple-watch-se';
    const ultra = name.match(/\bUltra\s*(\d+)?\b/i);
    if (ultra) return normal(ultra[0]);
    const series = name.match(/\bSeries\s*\d+\b/i);
    return series ? normal(series[0]) : '';
  }
  if (product.productCategory !== 'phone') return '';
  const model = name.match(
    /\b(?:iPhone\s+\d+(?:\s+(?:Pro\s+Max|Pro|Plus|mini))?|Pixel\s+\d+(?:\s+(?:Pro\s+XL|Pro|XL))?|Galaxy\s+(?:S\d+\+?(?:\s+(?:Ultra|Plus|FE))?|Z\s*(?:Fold|Flip)\s*\d+))(?=$|[\s,–—-])/i,
  );
  return model ? normal(model[0]) : '';
}

/** Prefer the same model, then brand, before other currently orderable offers. */
export function rankShopAlternatives(
  product: ShopCardProduct,
  candidates: (ShopCardProduct & { productVisibility?: boolean | null })[],
  limit = 4,
) {
  const family = productFamily(product);
  const score = (candidate: ShopCardProduct) =>
    (candidate.productCategory === product.productCategory ? 1000 : 0) +
    (family && family === productFamily(candidate) ? 100 : 0) +
    (product.productBrand &&
    candidate.productBrand?.trim().toLowerCase() ===
      product.productBrand.trim().toLowerCase()
      ? 10
      : 0);
  return candidates
    .filter(
      (candidate) =>
        candidate.pidProduct !== product.pidProduct &&
        candidate.productVisibility !== false &&
        shopStatusAllowsOrder(candidate.productStatus) &&
        Boolean(candidate.productName?.trim()) &&
        Number.isFinite(candidate.productPrice) &&
        Number(candidate.productPrice) > 0,
    )
    .sort(
      (a, b) =>
        score(b) - score(a) ||
        Number(a.productPrice) - Number(b.productPrice) ||
        a.pidProduct.localeCompare(b.pidProduct),
    )
    .slice(0, limit);
}
