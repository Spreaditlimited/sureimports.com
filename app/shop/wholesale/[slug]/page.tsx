import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue, getWholesaleModel } from '@/lib/shop/wholesale/catalogue';
import { wholesaleModels } from '@/lib/shop/wholesale/models';
import ResellerCalculator from './ResellerCalculator';
import RelatedWholesalePhones from './RelatedWholesalePhones';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };
const naira = (amount: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 0,
}).format(amount);

export function generateStaticParams() {
  return Object.keys(wholesaleModels).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const model = getWholesaleModel(slug);
  if (!model) return {};
  const title = `${model.name} Wholesale Cartons for Nigerian Resellers | Sure Imports`;
  const description = `Compare ${model.name} wholesale offers in 20-phone cartons. Choose a memory variant, review the listed carton price where available and ask Sure Imports for a confirmed quote.`;
  const url = `https://www.sureimports.com/shop/wholesale/${slug}`;
  return {
    title, description, alternates: { canonical: url },
    robots: slug === 'poco-c95' ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, images: model.image ? [`https://www.sureimports.com${model.image}`] : undefined },
  };
}

export default async function WholesaleModelPage({ params }: Props) {
  const { slug } = await params;
  const model = getWholesaleModel(slug);
  if (!model) notFound();
  const { offers } = await getWholesaleCatalogue();
  const variants = offers.filter(offer => offer.modelSlug === slug);
  if (!variants.length) notFound();
  const url = `https://www.sureimports.com/shop/wholesale/${slug}`;

  return <>
    <Navbar />
    <main className="min-h-screen bg-[var(--si-canvas)] pb-16" data-si-page-theme="service">
      <JsonLdScript data={[
        {
          '@context': 'https://schema.org', '@type': 'Product', '@id': `${url}#product`,
          name: model.name, description: model.introduction,
          image: model.image ? `https://www.sureimports.com${model.image}` : undefined,
          brand: { '@type': 'Brand', name: model.brand }, url, category: 'Wholesale mobile phones',
        },
        generateBreadcrumbSchema([
          { name: 'Home', url: '/' }, { name: 'Shop', url: '/shop' },
          { name: 'Wholesale phones', url: '/shop/wholesale' },
          { name: model.name, url: `/shop/wholesale/${slug}` },
        ]),
      ]} />

      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
        <Link href="/shop/wholesale" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-2 text-sm font-semibold text-[var(--si-accent)] transition hover:border-[var(--si-primary)] hover:bg-[var(--si-soft)]">
          <ArrowLeft size={17} aria-hidden="true" /> Back to wholesale phones
        </Link>
        <nav aria-label="Breadcrumb" className="mt-5 flex flex-wrap items-center gap-2 text-sm text-[var(--si-muted)]">
          <Link href="/shop">Shop</Link><span>/</span>
          <Link href="/shop/wholesale">Wholesale phones</Link><span>/</span>
          <span className="text-[var(--si-ink)]">{model.name}</span>
        </nav>

        <header className="mt-7 grid overflow-hidden rounded-[1.75rem] border border-[var(--si-border)] bg-[var(--si-surface)] shadow-[0_18px_55px_rgba(24,36,59,.06)] lg:grid-cols-[minmax(0,.9fr)_minmax(0,1fr)]">
          <div className="relative flex min-h-[300px] items-center justify-center bg-[var(--si-inset)] p-8 sm:min-h-[430px]">
            {model.image ? <Image src={model.image} alt={`${model.name} manufacturer product image`} fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-contain p-8" /> :
              <div className="text-center"><span className="text-6xl font-semibold text-[var(--si-accent)]">POCO</span><p className="mt-3 text-sm text-[var(--si-muted)]">Product image pending confirmation</p></div>}
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--si-accent)]">{model.brand} wholesale · 20 phones per carton</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--si-ink)] sm:text-5xl">{model.name}</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[var(--si-muted)]">{model.introduction}</p>
            <p className="mt-5 text-sm leading-6 text-[var(--si-muted)]">{variants.length} memory {variants.length === 1 ? 'option' : 'options'} available for enquiry. Choose the exact variant below to see its carton price or request a quote.</p>
            <a href="#offers" className="mt-7 inline-flex w-fit items-center justify-center rounded-xl bg-[var(--si-primary)] px-6 py-3.5 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95">View carton options</a>
          </div>
        </header>

        <section id="offers" className="mt-12 scroll-mt-28">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">Choose your variant</p>
            <h2 className="mt-2 text-3xl font-semibold text-[var(--si-ink)]">Carton options</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">Each offer covers 20 phones of one memory configuration. Displayed prices are indicative; we confirm stock and the final quote before payment.</p>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {variants.map(offer => <article id={offer.offerId.toLowerCase()} key={offer.offerId} className="scroll-mt-28 rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 shadow-[0_10px_35px_rgba(24,36,59,.04)] sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-accent)]">Offer {offer.offerId}</p><h3 className="mt-1 text-2xl font-semibold text-[var(--si-ink)]">{offer.ramStorage}</h3></div>
                <span className="rounded-full bg-[var(--si-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--si-accent)]">20 phones</span>
              </div>
              <div className="mt-6 border-y border-[var(--si-border)] py-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-muted)]">Carton price</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[var(--si-ink)]">{offer.cartonNgn === null ? 'Contact for pricing' : naira(offer.cartonNgn)}</p>
                {offer.perPhoneNgn !== null && <p className="mt-1 text-sm text-[var(--si-muted)]">{naira(offer.perPhoneNgn)} per phone equivalent</p>}
              </div>
              <div className="mt-5 space-y-3 text-sm leading-6 text-[var(--si-muted)]">
                <p><strong className="font-semibold text-[var(--si-ink)]">Colour options:</strong> {offer.colors.join(', ')}</p>
                {offer.supplierNote && <p><strong className="font-semibold text-[var(--si-ink)]">Supplier note:</strong> {offer.supplierNote}</p>}
                {offer.variantConfirmationRequired && <p className="rounded-lg bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-amber-900 dark:text-amber-200">Exact variant awaiting supplier confirmation.</p>}
              </div>
              <Link href={`?offer=${offer.offerId}#wholesale-enquiry`} className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-[var(--si-primary)] px-5 py-3 text-sm font-bold text-[var(--si-accent)] transition hover:bg-[var(--si-soft)]">{offer.cartonNgn === null ? 'Ask for pricing' : 'Enquire about this carton'}</Link>
            </article>)}
          </div>
        </section>

        <div className="mt-10"><ResellerCalculator offers={variants} /></div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.72fr)]">
          <section className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-[var(--si-ink)]">About this model</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {model.specifications.map(spec => <li key={spec} className="flex gap-3 text-sm leading-6 text-[var(--si-ink)]"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--si-primary)]" />{spec}</li>)}
            </ul>
            <p className="mt-6 text-sm leading-6 text-[var(--si-muted)]">{model.buyerNote}</p>
            {model.sourceUrl ? <p className="mt-4 text-xs leading-5 text-[var(--si-muted)]">Model specifications checked against <a href={model.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--si-accent)] underline">Xiaomi’s specification page</a>. Regional features and carton contents are confirmed with the supplier.</p> : <p className="mt-4 text-xs text-amber-800 dark:text-amber-200">Manufacturer specification and model code await supplier confirmation.</p>}
          </section>
          <aside className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-[var(--si-ink)]">Before you order</h2>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-[var(--si-muted)]">
              <li>Confirm your preferred memory and colour options.</li>
              <li>We check supplier stock and the exact regional variant.</li>
              <li>We send the final quote and delivery terms before payment.</li>
            </ul>
          </aside>
        </div>
        <RelatedWholesalePhones currentSlug={slug} offers={offers} />
      </div>
    </main>
    <Footer />
  </>;
}
