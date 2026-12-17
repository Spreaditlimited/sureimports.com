import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import {
  getWholesaleCatalogue,
  getWholesaleModel,
} from '@/lib/shop/wholesale/catalogue';
import { wholesaleModels } from '@/lib/shop/wholesale/models';
import RelatedWholesalePhones from './RelatedWholesalePhones';
import WholesaleNavigation from '../WholesaleNavigation';
import styles from '../WholesaleStorefront.module.css';

export const dynamic = 'force-dynamic';
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ offer?: string | string[] }>;
};
const naira = (amount: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);

function memoryLabel(value: string) {
  const [ram, storage] = value.split('+').map((part) => part.trim());
  return storage
    ? `${/^\d+$/.test(ram) ? `${ram}GB` : ram} RAM · ${storage} storage`
    : value;
}

export function generateStaticParams() {
  return Object.keys(wholesaleModels).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const model = getWholesaleModel(slug);
  if (!model) return {};
  const title = `${model.name} Wholesale Cartons for Nigerian Resellers`;
  const description = `Explore ${model.name} wholesale offers. Order 20 of this variant or request a mixed 20-phone carton with other models and colours, subject to supplier availability.`;
  const url = `https://www.sureimports.com/shop/wholesale/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: slug === 'poco-c95' ? { index: false, follow: true } : undefined,
    openGraph: {
      title: `${title} | Sure Imports`,
      description,
      url,
      images: model.image
        ? [`https://www.sureimports.com${model.image}`]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Sure Imports`,
      description,
      images: model.image
        ? [`https://www.sureimports.com${model.image}`]
        : ['https://www.sureimports.com/images/sure-imports-social-card.png'],
    },
  };
}

export default async function WholesaleModelPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const model = getWholesaleModel(slug);
  if (!model) notFound();

  const { offers } = await getWholesaleCatalogue();
  const variants = offers.filter((offer) => offer.modelSlug === slug);
  if (!variants.length) notFound();

  const requestedOffer = (await searchParams).offer;
  const requestedId =
    typeof requestedOffer === 'string' ? requestedOffer.toUpperCase() : '';
  const selected =
    variants.find((offer) => offer.offerId === requestedId) ??
    variants.find((offer) => offer.cartonNgn !== null) ??
    variants[0];
  const otherVariants = variants.filter(
    (offer) => offer.offerId !== selected.offerId,
  );
  const shownPrice =
    selected.cartonNgn === null
      ? ''
      : ` The listed carton price is ${naira(selected.cartonNgn)}.`;
  const whatsappMessage = `Hello Sure Imports. I want a carton of 20 ${model.name} phones, ${selected.ramStorage}, offer ${selected.offerId}.${shownPrice} Please confirm stock, exact regional variant, colour options, final price and delivery terms.`;
  const whatsappHref = `https://wa.me/message/CUR7YKW3K3RBA1?text=${encodeURIComponent(whatsappMessage)}`;
  const mixedCartonHref = `/shop/wholesale/build-carton?offer=${selected.offerId}`;
  const url = `https://www.sureimports.com/shop/wholesale/${slug}`;

  return (
    <>
      <Navbar />
      <main className={`${styles.page} pb-16`} data-si-page-theme="service">
        <JsonLdScript
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'Product',
              '@id': `${url}#product`,
              name: model.name,
              description: model.introduction,
              image: model.image
                ? `https://www.sureimports.com${model.image}`
                : undefined,
              brand: { '@type': 'Brand', name: model.brand },
              url,
              category: 'Wholesale mobile phones',
            },
            generateBreadcrumbSchema([
              { name: 'Home', url: '/' },
              { name: 'Shop', url: '/shop' },
              { name: 'Wholesale phones', url: '/shop/wholesale' },
              { name: model.name, url: `/shop/wholesale/${slug}` },
            ]),
          ]}
        />

        <WholesaleNavigation current="model" />
        <div className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mt-5 flex flex-wrap items-center gap-2 text-sm text-[var(--si-muted)]"
          >
            <Link href="/shop">Shop</Link>
            <span>/</span>
            <Link href="/shop/wholesale">Wholesale phones</Link>
            <span>/</span>
            <span className="text-[var(--si-ink)]">{model.name}</span>
          </nav>

          <header className="mt-7 grid overflow-hidden rounded-[1.75rem] border border-[var(--si-border)] bg-[var(--si-surface)] shadow-[var(--si-shadow)] lg:grid-cols-[minmax(0,.9fr)_minmax(0,1fr)]">
            <div className="relative flex min-h-[300px] items-center justify-center bg-[var(--si-inset)] p-8 sm:min-h-[460px]">
              {model.image ? (
                <Image
                  src={model.image}
                  alt={`${model.name} manufacturer product image`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-contain p-8"
                />
              ) : (
                <div className="text-center">
                  <span className="text-6xl font-semibold text-[var(--si-accent)]">
                    POCO
                  </span>
                  <p className="mt-3 text-sm text-[var(--si-muted)]">
                    Product image pending confirmation
                  </p>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">
                Wholesale carton offer · {selected.offerId}
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--si-ink)] sm:text-5xl">
                {model.name}
              </h1>
              <p className="mt-3 text-lg font-semibold text-[var(--si-ink)]">
                {memoryLabel(selected.ramStorage)}
              </p>
              <p className="mt-4 text-sm leading-6 text-[var(--si-muted)]">
                This listed offer is priced for 20 phones of the memory
                configuration shown. You can instead mix models, memory options
                and colours in one 20-phone carton, subject to supplier
                availability. We quote a mixed carton separately.
              </p>

              <div className="mt-6 rounded-2xl border border-[var(--si-border)] bg-[var(--si-canvas)] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-muted)]">
                  Indicative price · 20 of this exact offer
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--si-ink)]">
                  {selected.cartonNgn === null
                    ? 'Ask for pricing'
                    : naira(selected.cartonNgn)}
                </p>
                {selected.perPhoneNgn !== null && (
                  <p className="mt-1 text-sm text-[var(--si-muted)]">
                    {naira(selected.perPhoneNgn)} per phone equivalent · 20
                    phones in the carton
                  </p>
                )}
              </div>

              <p className="mt-5 text-sm leading-6 text-[var(--si-muted)]">
                <strong className="text-[var(--si-ink)]">
                  Possible colours:
                </strong>{' '}
                {selected.colors.join(', ')}. You can request a colour mix; we
                confirm what is available.
              </p>
              {selected.supplierNote && (
                <p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">
                  <strong className="text-[var(--si-ink)]">
                    Supplier note:
                  </strong>{' '}
                  {selected.supplierNote}
                </p>
              )}
              {selected.variantConfirmationRequired && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
                  Exact variant requires supplier confirmation before payment.
                </p>
              )}
              <p className="mt-4 text-xs leading-5 text-[var(--si-muted)]">
                We confirm supplier stock, carton contents and the final quote
                before payment.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-[var(--si-primary)] px-6 py-3.5 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95"
                >
                  Ask about this offer
                </a>
                <Link
                  href={mixedCartonHref}
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-6 py-3.5 text-sm font-bold text-[var(--si-accent)] transition hover:border-[var(--si-primary)] hover:bg-[var(--si-soft)]"
                >
                  Build your carton
                </Link>
              </div>
            </div>
          </header>

          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.72fr)]">
            <section className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">
                The phone model
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--si-ink)]">
                About {model.name}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[var(--si-muted)]">
                {model.introduction}
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {model.specifications.map((spec) => (
                  <li
                    key={spec}
                    className="flex gap-3 text-sm leading-6 text-[var(--si-ink)]"
                  >
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--si-primary)]" />
                    {spec}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm leading-6 text-[var(--si-muted)]">
                {model.buyerNote}
              </p>
              {model.sourceUrl ? (
                <p className="mt-4 text-xs leading-5 text-[var(--si-muted)]">
                  Model specifications checked against{' '}
                  <a
                    href={model.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--si-accent)] underline"
                  >
                    Xiaomi’s specification page
                  </a>
                  . Regional features and carton contents are confirmed with the
                  supplier.
                </p>
              ) : (
                <p className="mt-4 text-xs text-amber-800 dark:text-amber-200">
                  Manufacturer specification and model code await supplier
                  confirmation.
                </p>
              )}
            </section>
            <aside className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 sm:p-8">
              <h2 className="text-2xl font-semibold text-[var(--si-ink)]">
                Before you order
              </h2>
              <ul className="mt-5 space-y-4 text-sm leading-6 text-[var(--si-muted)]">
                <li>
                  Tell us if you want 20 of this offer or a mix of models and
                  colours adding up to 20.
                </li>
                <li>We check supplier stock and the exact regional version.</li>
                <li>
                  We send the final quote and delivery terms before payment.
                </li>
              </ul>
            </aside>
          </div>

          {otherVariants.length > 0 && (
            <section
              aria-labelledby="other-memory-title"
              className="mt-12 rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 sm:p-8"
            >
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">
                Same phone, different memory
              </p>
              <h2
                id="other-memory-title"
                className="mt-2 text-2xl font-semibold text-[var(--si-ink)]"
              >
                Other {model.name} configurations
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--si-muted)]">
                These memory versions have different prices when bought as 20 of
                one offer. You can request a mix of variants in one carton; we
                confirm availability and quote the combination separately.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {otherVariants.map((offer) => (
                  <Link
                    key={offer.offerId}
                    href={`/shop/wholesale/${slug}?offer=${offer.offerId}`}
                    className="flex min-h-20 items-center justify-between gap-4 rounded-xl border border-[var(--si-border)] bg-[var(--si-canvas)] px-4 py-3 transition hover:border-[var(--si-primary)] hover:bg-[var(--si-soft)]"
                  >
                    <span>
                      <strong className="block text-sm text-[var(--si-ink)]">
                        {memoryLabel(offer.ramStorage)}
                      </strong>
                      <span className="mt-1 block text-xs text-[var(--si-muted)]">
                        Offer {offer.offerId} · 20 phones
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-[var(--si-accent)]">
                      View offer
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <RelatedWholesalePhones currentSlug={slug} offers={offers} />
        </div>
      </main>
      <Footer />
    </>
  );
}
