import { commerceMetadata } from '@/lib/commerce-content/metadata';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getShopProduct } from '@/lib/shop/catalogue';
import { unavailablePhoneIds } from '@/lib/shop/unavailable-phone-archive';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  return commerceMetadata('seo.unavailable-phones', {
    title: 'Unavailable Phone Models in Nigeria',
    description:
      'Explore phone models that are unavailable now, compare them with currently listed alternatives and ask Sure Imports about sourcing options.',
    alternates: {
      canonical: 'https://www.sureimports.com/shop/unavailable-phones',
    },
  });
}
export default async function UnavailablePhonesPage() {
  const rows = await Promise.all(
    unavailablePhoneIds.map((id) => getShopProduct(id)),
  );
  const products = rows.filter((row) => row?.productStatus === 'unavailable');
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#fcfcfd] px-4 pb-20 pt-28 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
        <div className="si-public-inner">
          <nav className="text-sm text-slate-500">
            <CommerceLink
              href="/shop"
              className="underline underline-offset-4"
              document="ui.app.shop.unavailablephones.page"
            >
              <CommerceCopy
                document="ui.app.shop.unavailablephones.page"
                field="text_28742cc9"
                fallback="Shop"
              />
            </CommerceLink>{' '}
            / Unavailable phones
          </nav>
          <header className="max-w-3xl py-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#48439B] dark:text-indigo-300">
              <CommerceCopy
                document="ui.app.shop.unavailablephones.page"
                field="text_a498bb1e"
                fallback="Phone catalogue"
              />
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              <CommerceCopy
                document="ui.app.shop.unavailablephones.page"
                field="text_ff033cd1"
                fallback="Unavailable phone models"
              />
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              <CommerceCopy
                document="ui.app.shop.unavailablephones.page"
                field="text_bc0a369b"
                fallback="These models are shown to help you research your options. They cannot be ordered at the moment, and old prices are not shown. Ask Sure Imports whether we can source a specific model or suggest an available alternative."
              />
            </p>
          </header>
          <div className="grid gap-5 sm:grid-cols-2">
            {products.map(
              (product) =>
                product && (
                  <article
                    key={product.pidProduct}
                    className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                      <CommerceCopy
                        document="ui.app.shop.unavailablephones.page"
                        field="text_7ec0ba65"
                        fallback="Unavailable now"
                      />
                    </span>
                    <h2 className="mt-4 text-xl font-bold">
                      {product.productName}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {product.productDescription}
                    </p>
                    <Link
                      href={`/shop/${product.pidProduct}`}
                      className="mt-5 inline-flex rounded-full bg-[#48439B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#38337c]"
                    >
                      <CommerceCopy
                        document="ui.app.shop.unavailablephones.page"
                        field="text_24df9ccd"
                        fallback="Read about this model"
                      />
                    </Link>
                  </article>
                ),
            )}
          </div>
          <p className="mt-8 text-sm text-slate-600 dark:text-slate-300">
            <CommerceCopy
              document="ui.app.shop.unavailablephones.page"
              field="text_1919ae40"
              fallback="For phones we can currently source, {s0} or {s1}."
              slots={{
                s0: (
                  <CommerceLink
                    href="/shop/category/phones"
                    className="font-semibold text-[#48439B] underline underline-offset-4"
                    document="ui.app.shop.unavailablephones.page"
                  >
                    <CommerceCopy
                      document="ui.app.shop.unavailablephones.page"
                      field="text_58bc14b1"
                      fallback="browse the available phone shop"
                    />
                  </CommerceLink>
                ),
                s1: (
                  <CommerceLink
                    href="/shop/compare-phones"
                    className="font-semibold text-[#48439B] underline underline-offset-4"
                    document="ui.app.shop.unavailablephones.page"
                  >
                    <CommerceCopy
                      document="ui.app.shop.unavailablephones.page"
                      field="text_ba9d7ece"
                      fallback="compare models"
                    />
                  </CommerceLink>
                ),
              }}
            />
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
