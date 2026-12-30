
import { DisclosureSummary } from '@/components/ui/disclosure';
import { pageShareMetadata } from '@/lib/seo/share';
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
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue } from '@/lib/shop/wholesale/catalogue';
import CartonBuilder from './CartonBuilder';
import WholesaleNavigation from '../WholesaleNavigation';
import styles from '../WholesaleStorefront.module.css';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = pageShareMetadata('/shop/wholesale/build-carton', {
  title: 'Build a Mixed Wholesale Phone Carton',
  description:
    'Choose 20 wholesale phones across Redmi, POCO and Xiaomi models, memory options and colours. See an indicative phone total where public prices are available, then confirm stock and delivery.',
  alternates: {
    canonical: 'https://www.sureimports.com/shop/wholesale/build-carton',
  },
  openGraph: {
    title: 'Build a Mixed Wholesale Phone Carton | Sure Imports',
    description:
      'Choose models, colours and quantities for a 20-phone carton. Review the phone total and request a confirmed quote.',
    url: 'https://www.sureimports.com/shop/wholesale/build-carton',
    images: ['/images/sure-imports-social-card.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Build a Mixed Wholesale Phone Carton | Sure Imports',
    description:
      'Choose models, memory options, colours and quantities totalling 20 phones, then send your carton for a confirmed quote.',
    images: ['/images/sure-imports-social-card.png'],
  },
});
export default async function BuildCartonPage({
  searchParams,
}: {
  searchParams: Promise<{
    offer?: string | string[];
  }>;
}) {
  const { offers } = await getWholesaleCatalogue();
  const query = await searchParams;
  const requested =
    typeof query.offer === 'string' ? query.offer.toUpperCase() : '';
  const initialOfferId = offers.some((offer) => offer.offerId === requested)
    ? requested
    : undefined;
  return (
    <>
      <Navbar />
      <main className={`${styles.page} pb-20`} data-si-page-theme="service">
        <JsonLdScript
          data={generateBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            { name: 'Wholesale phones', url: '/shop/wholesale' },
            { name: 'Build a carton', url: '/shop/wholesale/build-carton' },
          ])}
        />
        <WholesaleNavigation current="builder" />
        <div className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex min-h-11 flex-wrap items-center gap-2 text-xs text-[var(--si-muted)]"
          >
            <CommerceLink
              href="/shop/wholesale"
              document="ui.app.shop.wholesale.buildcarton.page"
            >
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.page"
                field="text_11ceceac"
                fallback="Wholesale phones"
              />
            </CommerceLink>
            <span>
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.page"
                field="text_2a0c975e"
                fallback="/"
              />
            </span>
            <span className="text-[var(--si-ink)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.page"
                field="text_5bba9b29"
                fallback="Build your carton"
              />
            </span>
          </nav>
          <header className={styles.builderHeader}>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--si-accent)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.page"
                field="text_8533b9b9"
                fallback="Wholesale phone shop"
              />
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--si-ink)] sm:text-5xl">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.page"
                field="text_5bba9b29"
                fallback="Build your carton"
              />
            </h1>
            <p className="mt-4 text-base leading-7 text-[var(--si-muted)]">
              <CommerceCopy
                document="ui.app.shop.wholesale.buildcarton.page"
                field="text_2c0bc966"
                fallback="Choose 20 phones across models, memory options and colours. Review the indicative phone total, then request a confirmed quote for supplier stock and delivery."
              />
            </p>
            <details className={styles.builderHelp}>
              <DisclosureSummary>
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.page"
                  field="text_db614ff4"
                  fallback="How to build your carton"
                />
              </DisclosureSummary>
              <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-6 text-[var(--si-muted)]">
                <li>
                  <CommerceCopy
                    document="ui.app.shop.wholesale.buildcarton.page"
                    field="text_1fe14b57"
                    fallback="Add an offer, then choose its colour and quantity. Add a separate row for each memory option or colour allocation."
                  />
                </li>
                <li>
                  <CommerceCopy
                    document="ui.app.shop.wholesale.buildcarton.page"
                    field="text_68ba08df"
                    fallback="Reach exactly 20 phones. Check whether the shown amount is a complete phone total or a partial subtotal; delivery is confirmed separately."
                  />
                </li>
                <li>
                  <CommerceCopy
                    document="ui.app.shop.wholesale.buildcarton.page"
                    field="text_506829d8"
                    fallback="Send your contact details for review. Check the itemised quote before approving it and requesting an invoice."
                  />
                </li>
              </ol>
              <p className="mt-4 text-sm leading-6 text-[var(--si-muted)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.buildcarton.page"
                  field="text_ee609709"
                  fallback="Sending a request does not reserve stock or create a payment obligation. Read the {s0} if you need help choosing your mix."
                  slots={{
                    s0: (
                      <CommerceLink
                        href="/shop/wholesale#wholesale-buying-guide"
                        className="font-semibold text-[var(--si-accent)] underline underline-offset-4"
                        document="ui.app.shop.wholesale.buildcarton.page"
                      >
                        <CommerceCopy
                          document="ui.app.shop.wholesale.buildcarton.page"
                          field="text_8a74c01d"
                          fallback="carton, quote and delivery guide"
                        />
                      </CommerceLink>
                    ),
                  }}
                />
              </p>
            </details>
          </header>
          <div className="mt-8">
            <CartonBuilder offers={offers} initialOfferId={initialOfferId} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
