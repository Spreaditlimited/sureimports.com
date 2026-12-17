export type GuideProduct = {
  pidProduct: string;
  productName: string | null;
  productPrice: number | null;
  productStatus: string | null;
};

export function guideStorage(name: string | null) {
  return Number(name?.match(/\b(64|128|256|512)GB\b/i)?.[1] || 0);
}

export function guideModelProducts<T extends GuideProduct>(
  products: T[],
  model: string,
) {
  const escaped = model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`^${escaped}\\s+(?:64|128|256|512)GB\\b`, 'i');
  return products
    .filter(
      (p) =>
        match.test(p.productName || '') &&
        p.pidProduct !== 'STORE1753338854774' &&
        typeof p.productPrice === 'number' &&
        Number.isFinite(p.productPrice) &&
        p.productPrice > 0 &&
        ['', 'available'].includes(
          (p.productStatus || '').trim().toLowerCase(),
        ),
    )
    .sort((a, b) => guideStorage(a.productName) - guideStorage(b.productName));
}

export function matchingGuidePrices<T extends GuideProduct>(
  own: T[],
  other: T[],
) {
  return [...new Set(own.map((p) => guideStorage(p.productName)))].map(
    (storage) => {
      const selected = own.find(
        (p) => guideStorage(p.productName) === storage,
      )!;
      const alternative = other.find(
        (p) => guideStorage(p.productName) === storage,
      );
      return {
        storage,
        selected,
        alternative,
        difference: alternative
          ? alternative.productPrice! - selected.productPrice!
          : null,
      };
    },
  );
}
