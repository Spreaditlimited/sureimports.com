import type { ShopCardProduct } from './discovery';

// Editorial selections, not a sales ranking. Prices, images and conditions
// always come from the current public catalogue, never from this configuration.
export const storefrontSelection = {
  hero: 'STORE1743682268884',
  featured: [
    'STORE1751965923793',
    'STORE1743977515337',
    'STORE1750672087760',
    'STORE1757421372895',
  ],
  categories: {
    phone: 'STORE1743682268884',
    laptop: 'STORE1750672087760',
    watch: 'STORE1757421372895',
  },
} as const;

export type ShopMerchandising = {
  hero: ShopCardProduct | null;
  featured: ShopCardProduct[];
  categories: Partial<Record<string, ShopCardProduct>>;
};

export const storefrontProductIds = [
  ...new Set([
    storefrontSelection.hero,
    ...storefrontSelection.featured,
    ...Object.values(storefrontSelection.categories),
  ]),
];

export function selectShopMerchandising(
  publicProducts: readonly ShopCardProduct[],
  selection: {
    hero: string;
    featured: readonly string[];
    categories: Record<string, string>;
  } = storefrontSelection,
): ShopMerchandising {
  const eligible = publicProducts.filter(
    (product) =>
      product.productStatus !== 'unavailable' &&
      Boolean(product.productName?.trim()) &&
      Boolean(product.productImage?.trim()) &&
      Number.isFinite(product.productPrice) &&
      Number(product.productPrice) > 0 &&
      (!product.productMOQ || product.productMOQ <= 1),
  );
  const byId = new Map(
    eligible.map((product) => [product.pidProduct, product]),
  );
  return {
    hero: byId.get(selection.hero) || null,
    featured: selection.featured.flatMap((id) => {
      const product = byId.get(id);
      return product ? [product] : [];
    }),
    categories: Object.fromEntries(
      Object.entries(selection.categories).flatMap(([category, id]) => {
        const product = byId.get(id);
        return product?.productCategory === category
          ? [[category, product]]
          : [];
      }),
    ),
  };
}
