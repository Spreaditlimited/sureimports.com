/** Closed public collections: no search strings, account data or private order references. */
export const shareCollections: Record<
  string,
  { path: string; title: string; category?: string; wholesale?: boolean }
> = {
  retail: { path: '/shop', title: 'Import Quality Gadgets from China' },
  phones: {
    path: '/shop/category/phones',
    title: 'Your next phone starts here',
    category: 'phone',
  },
  laptops: {
    path: '/shop/category/laptops',
    title: 'Make room for your next chapter',
    category: 'laptop',
  },
  watches: {
    path: '/shop/category/watches',
    title: 'Find your next watch',
    category: 'watch',
  },
  prices: {
    path: '/shop/phone-prices',
    title: 'Compare current phone prices',
    category: 'phone',
  },
  compare: {
    path: '/shop/compare-phones',
    title: 'Find the phone that fits your day',
    category: 'phone',
  },
  alternatives: {
    path: '/shop/unavailable-phones',
    title: 'Explore available alternatives',
    category: 'phone',
  },
  wholesale: {
    path: '/shop/wholesale',
    title: 'Wholesale phones for your business',
    wholesale: true,
  },
  carton: {
    path: '/shop/wholesale/build-carton',
    title: 'Your models. Your colour mix.',
    wholesale: true,
  },
  'buy-phones': {
    path: '/buy-phones-from-china',
    title: 'Buy phones from China',
    category: 'phone',
  },
};
export function collectionShareImage(path: string) {
  const collection = Object.entries(shareCollections).find(
    ([, value]) => value.path === path,
  );
  return collection ? `/share/shop/${collection[0]}?v=1` : null;
}
