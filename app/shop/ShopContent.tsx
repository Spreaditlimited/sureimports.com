'use client';

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/shop/ProductCard';
import CartSidebar from '@/app/dashboard/shop/components/CartSidebar';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  shopListingHref,
  shopCategories,
  SHOP_PAGE_SIZE,
  type ShopQuery,
  type ShopCardProduct,
} from '@/lib/shop/discovery';
import { ArrowUpRight, ShoppingCart } from 'lucide-react';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';
import { useShopCart } from '@/app/context/ShopCartContext';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import heroStyles from './ShopHero.module.css';
import ShopStorefront, {
  ShopBuyingHelp,
} from '@/components/shop/ShopStorefront';
import type { ShopMerchandising } from '@/lib/shop/merchandising';
import PhonePriceListButton from '@/components/shop/PhonePriceListButton';
import ShopVideoStories from '@/components/shop/ShopVideoStories';

export type StoreProduct = ShopCardProduct;
type ShopInitialData = {
  products: StoreProduct[];
  categories: string[];
  totalCount: number;
};
export default function ShopContent({
  initialData,
  query,
  merchandising,
}: {
  initialData: ShopInitialData;
  query: ShopQuery;
  merchandising?: ShopMerchandising;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { cartCount } = useShopCart();
  const [searchQuery, setSearchQuery] = useState(query.q);
  const [loading, startTransition] = useTransition();
  const activeCategory = query.category || 'All Products';
  const products = initialData.products;
  const categories = ['All Products', ...initialData.categories];
  const page = query.page;
  const totalPages = Math.ceil(initialData.totalCount / SHOP_PAGE_SIZE);
  const totalCount = initialData.totalCount;
  const showVideos = !query.q && !query.category && page === 1;
  const [showCartSidebar, setShowCartSidebar] = useState(false);
  const categoryRowRef = useRef<HTMLDivElement | null>(null);
  const selectedCategory = shopCategories.find(
    (category) => category.value === query.category,
  );
  useEffect(() => {
    // Prevent restoring a stale horizontal scroll offset that can hide the first chip.
    categoryRowRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [categories.length]);

  useEffect(() => {
    if (searchParams.get('openCart') === '1') {
      setShowCartSidebar(true);
      const url = new URL(window.location.href);
      url.searchParams.delete('openCart');
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    }
  }, [searchParams]);

  useEffect(() => {
    const handleOpenShopCart = () => setShowCartSidebar(true);
    window.addEventListener('open-shop-cart', handleOpenShopCart);
    return () =>
      window.removeEventListener('open-shop-cart', handleOpenShopCart);
  }, []);

  const mappedProducts = useMemo(
    () =>
      products.map((product) => ({
        id: product.pidProduct,
        name: product.productName || 'Unnamed Product',
        brand: product.productBrand || 'Unknown Brand',
        category: product.productCategory || 'General',
        priceNGN: Number(product.productPrice || 0),
        image: resolveMediaUrl(product.productImage) || '',
        condition: product.productCondition,
        minimumQuantity: product.productMOQ,
      })),
    [products],
  );

  return (
    <>
      <Navbar />
      <main
        className={`${heroStyles.shop} min-h-screen`}
        data-si-page-theme="service"
      >
        <nav className={heroStyles.storeNav} aria-label="Shop navigation">
          <Link
            href="/shop"
            className={heroStyles.storeName}
            aria-current={showVideos ? 'page' : undefined}
          >
            Shop
          </Link>
          <div className={heroStyles.storeNavLinks}>
            {shopCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/shop/category/${category.slug}#shop-products`}
                aria-current={
                  query.category === category.value ? 'page' : undefined
                }
              >
                {category.name}
              </Link>
            ))}
          </div>
          <Link href="/shop/wholesale" className={heroStyles.wholesaleLink}>
            Wholesale <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setShowCartSidebar(true)}
            className={heroStyles.cartButton}
            aria-label={`Open cart, ${cartCount} items`}
          >
            <ShoppingCart size={18} aria-hidden="true" />
            <span className={heroStyles.cartLabel}>Cart</span>
            <span className={heroStyles.cartCount}>{cartCount}</span>
          </button>
        </nav>
        {showVideos ? (
          <ShopStorefront data={merchandising} />
        ) : (
          <header className={heroStyles.collectionHeader}>
            <Link href="/shop">Shop /</Link>
            <h1>
              {query.q
                ? `Search results for “${query.q}”`
                : selectedCategory?.name || 'Explore the catalogue'}
            </h1>
            <p>
              {selectedCategory?.description ||
                'Explore phones, laptops and watches sourced from China for delivery in Nigeria.'}
            </p>
          </header>
        )}

        <section id="shop-products" className={heroStyles.catalogue}>
          <div className={heroStyles.catalogueHeading}>
            <h2 className="text-2xl font-semibold text-[var(--si-ink)]">
              {query.q
                ? 'Search results'
                : selectedCategory?.name || 'Explore the catalogue'}
            </h2>
            {(!query.category || query.category === 'phone') && (
              <PhonePriceListButton className={heroStyles.priceListAction} />
            )}
          </div>
          <div className={heroStyles.toolbar}>
            <div className={heroStyles.searchRow}>
              <CatalogueSearch
                label="Search catalogue"
                placeholder="Search by brand or model…"
                value={searchQuery}
                onChange={setSearchQuery}
                onClear={() => {
                  setSearchQuery('');
                  startTransition(() =>
                    router.push(
                      shopListingHref({ ...query, q: '', page: 1 }) +
                        '#shop-products',
                    ),
                  );
                }}
                action={shopListingHref({ ...query, q: '', page: 1 })}
                onSubmit={(event) => {
                  event.preventDefault();
                  startTransition(() =>
                    router.push(
                      shopListingHref({
                        ...query,
                        q: searchQuery.trim(),
                        page: 1,
                      }) + '#shop-products',
                    ),
                  );
                }}
              />
            </div>

            <div
              ref={categoryRowRef}
              className={heroStyles.categories}
              role="group"
              aria-label="Product categories"
            >
              {categories.map((category) => (
                <Link
                  key={category}
                  href={
                    shopListingHref({
                      ...query,
                      category: category === 'All Products' ? '' : category,
                      page: 1,
                    }) + '#shop-products'
                  }
                  aria-current={
                    activeCategory === category ? 'page' : undefined
                  }
                  className={heroStyles.categoryButton}
                >
                  {shopCategories.find((item) => item.value === category)
                    ?.name || category}
                </Link>
              ))}
            </div>
            <div className={heroStyles.resultsRow}>
              <p role="status" aria-live="polite">
                {loading
                  ? 'Finding products…'
                  : `${totalCount} ${totalCount === 1 ? 'product' : 'products'}${query.q ? ` matching “${query.q}”` : ''}`}
              </p>
              {(query.q || activeCategory !== 'All Products') && (
                <Link href="/shop#shop-products">Clear filters</Link>
              )}
            </div>
          </div>

          <div className={heroStyles.productGrid}>
            {loading ? (
              <p className="col-span-full py-12 text-center text-slate-500">
                Loading products...
              </p>
            ) : mappedProducts.length === 0 ? (
              <p className="col-span-full py-12 text-center text-slate-500">
                No products found.
              </p>
            ) : (
              mappedProducts.map((product) => (
                <ProductCard key={product.id} {...product} compact />
              ))
            )}
          </div>
          {totalPages > 1 && (
            <nav className={heroStyles.pagination} aria-label="Product pages">
              {page > 1 ? (
                <Link
                  href={
                    shopListingHref({ ...query, page: page - 1 }) +
                    '#shop-products'
                  }
                >
                  Previous
                </Link>
              ) : (
                <span aria-disabled="true">Previous</span>
              )}
              <span>
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={
                    shopListingHref({ ...query, page: page + 1 }) +
                    '#shop-products'
                  }
                >
                  Next
                </Link>
              ) : (
                <span aria-disabled="true">Next</span>
              )}
            </nav>
          )}
        </section>
        {showVideos && <ShopVideoStories />}
        <ShopBuyingHelp />
      </main>
      <CartSidebar
        isOpen={showCartSidebar}
        onClose={() => setShowCartSidebar(false)}
      />
      <Footer />
    </>
  );
}
