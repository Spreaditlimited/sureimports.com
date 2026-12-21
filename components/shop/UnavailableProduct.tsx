import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Clock3, Package } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ProductCard from './ProductCard';
import GoogleReviews from '@/components/reviews/GoogleReviews';
import ProductImage from './ProductImage';
import NccShopTrust from './NccShopTrust';
import { resolveMediaUrl } from '@/lib/cloudinary/url';
import {
  shopCategories,
  shopProductUrl,
  type ShopCardProduct,
  type ShopProduct,
} from '@/lib/shop/discovery';
import { unavailableProductMessage } from '@/lib/shop/product-availability';
export default function UnavailableProduct({
  product,
  alternatives,
}: {
  product: ShopProduct;
  alternatives: ShopCardProduct[];
}) {
  const category = shopCategories.find(
    (c) => c.value === product.productCategory,
  );
  const sameCategory = alternatives.some(
    (p) => p.productCategory === product.productCategory,
  );
  const categoryHref =
    category && sameCategory ? `/shop/category/${category.slug}` : '/shop';
  const browseLabel =
    category && sameCategory
      ? `Browse available ${category.name.toLowerCase()}`
      : 'Browse available products';
  const image = resolveMediaUrl(product.productImage);
  const name = product.productName || 'This product';
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 sm:pt-32 lg:px-8">
        <div className="si-public-inner">
          <CommerceLink
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#48439B] dark:text-slate-300"
            document="ui.components.shop.UnavailableProduct"
          >
            <CommerceCopy
              document="ui.components.shop.UnavailableProduct"
              field="text_c0072661"
              fallback="{s0} Back to the shop"
              slots={{
                s0: <ArrowLeft className="h-4 w-4" />,
              }}
            />
          </CommerceLink>
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div className="relative order-2 aspect-square overflow-hidden rounded-[32px] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 lg:order-none">
              {image ? (
                <ProductImage
                  src={image}
                  alt={name}
                  phone={['phone', 'phones'].includes(
                    (product.productCategory || '').toLowerCase(),
                  )}
                  detail
                  priority
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-slate-400">
                  <Package className="h-16 w-16" strokeWidth={1} />
                  <span className="text-sm">
                    <CommerceCopy
                      document="ui.components.shop.UnavailableProduct"
                      field="text_1aa3a962"
                      fallback="Sure Imports shop"
                    />
                  </span>
                </div>
              )}
            </div>
            <div className="order-1 min-w-0 lg:order-none">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
                <CommerceCopy
                  document="ui.components.shop.UnavailableProduct"
                  field="text_26a0c707"
                  fallback="Product availability"
                />
              </p>
              <h1 className="mt-4 break-words text-3xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-4xl">
                {
                  <CommerceLiteral
                    document="ui.components.shop.UnavailableProduct"
                    value={name}
                  />
                }
              </h1>
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/30 sm:p-6">
                <h2 className="flex items-start gap-3 text-xl font-bold text-amber-900 dark:text-amber-200">
                  <Clock3 className="mt-0.5 h-6 w-6 shrink-0" />
                  {
                    <CommerceLiteral
                      document="ui.components.shop.UnavailableProduct"
                      value={unavailableProductMessage}
                    />
                  }
                </h2>
                <p className="mt-3 leading-relaxed text-amber-900/80 dark:text-amber-100/80">
                  <CommerceCopy
                    document="ui.components.shop.UnavailableProduct"
                    field="text_4f8c2bd2"
                    fallback="We are not taking orders for this product right now. {s0}"
                    slots={{
                      s0:
                        alternatives.length > 0
                          ? 'Browse our available range below, or speak with us about a suitable alternative.'
                          : 'Speak with our team about sourcing it or finding another option.',
                    }}
                  />
                </p>
              </div>
              <p className="mt-5 leading-relaxed text-slate-600 dark:text-slate-300">
                <CommerceCopy
                  document="ui.components.shop.UnavailableProduct"
                  field="text_c7192506"
                  fallback="Have your heart set on this one? Ask our team whether we can source it. We will confirm any available option, its current price and delivery estimate before you place an order."
                />
              </p>
              <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href={categoryHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[#48439B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#38337c]"
                >
                  {
                    <CommerceLiteral
                      document="ui.components.shop.UnavailableProduct"
                      value={browseLabel}
                    />
                  }{' '}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <WhatsAppButton
                  waID="CUR7YKW3K3RBA1"
                  message={`Hello Sure Imports, I found this product: ${name}. ${shopProductUrl(product.pidProduct)} Can you advise on availability or a suitable alternative?`}
                  variant="inline"
                  triggerLabel="Ask Sure Imports"
                  showInlineIcon
                  triggerClassName="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              {['phone', 'phones'].includes(
                (product.productCategory || '').toLowerCase(),
              ) && <NccShopTrust compact />}
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                <CommerceCopy
                  document="ui.components.shop.UnavailableProduct"
                  field="text_f75e4e43"
                  fallback="Prefer another way to reach us? {s0}."
                  slots={{
                    s0: (
                      <CommerceLink
                        href="/contact-us#contact-options"
                        className="font-semibold underline underline-offset-4"
                        document="ui.components.shop.UnavailableProduct"
                      >
                        <CommerceCopy
                          document="ui.components.shop.UnavailableProduct"
                          field="text_5513ea7e"
                          fallback="Contact our team"
                        />
                      </CommerceLink>
                    ),
                  }}
                />
              </p>
            </div>
          </div>
          {alternatives.length > 0 && (
            <section className="mt-16 border-t border-slate-200 pt-10 dark:border-slate-800 sm:mt-20">
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {sameCategory
                      ? 'Available alternatives'
                      : 'Explore our available range'}
                  </h2>
                  <p className="mt-2 max-w-2xl leading-relaxed text-slate-600 dark:text-slate-300">
                    {sameCategory
                      ? 'These products are available to order from Sure Imports. Choose an option to see its features and current price.'
                      : 'There are no available alternatives in this category right now. You can still explore these products or ask us for help finding what you need.'}
                  </p>
                </div>
                <Link
                  href={sameCategory ? categoryHref : '/shop'}
                  className="text-sm font-bold text-[#48439B] underline underline-offset-4 dark:text-indigo-300"
                >
                  <CommerceCopy
                    document="ui.components.shop.UnavailableProduct"
                    field="text_649accf5"
                    fallback="View the full range"
                  />
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {alternatives.map((p) => (
                  <ProductCard
                    key={p.pidProduct}
                    id={p.pidProduct}
                    name={p.productName || 'Product'}
                    brand={p.productBrand || ''}
                    category={p.productCategory || ''}
                    priceNGN={Number(p.productPrice)}
                    image={resolveMediaUrl(p.productImage) || ''}
                    condition={p.productCondition}
                    minimumQuantity={p.productMOQ}
                  />
                ))}
              </div>
            </section>
          )}
          <GoogleReviews focus="phones" />
        </div>
      </main>
      <Footer />
    </>
  );
}
