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
    <main className="min-h-screen bg-[#F8F9FC] pb-16" data-si-page-theme="service">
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
        <Link href="/shop/wholesale" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#DADDE9] bg-white px-4 py-2 text-sm font-semibold text-[#48439B] transition hover:border-[#48439B] hover:bg-[#F3F2FD]">
          <ArrowLeft size={17} aria-hidden="true" /> Back to wholesale phones
        </Link>
        <nav aria-label="Breadcrumb" className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/shop">Shop</Link><span>/</span>
          <Link href="/shop/wholesale">Wholesale phones</Link><span>/</span>
          <span className="text-[#18243B]">{model.name}</span>
        </nav>

        <header className="mt-7 grid overflow-hidden rounded-[1.75rem] border border-[#E3E6EF] bg-white shadow-[0_18px_55px_rgba(24,36,59,.06)] lg:grid-cols-[minmax(0,.9fr)_minmax(0,1fr)]">
          <div className="relative flex min-h-[300px] items-center justify-center bg-[#F2F4FA] p-8 sm:min-h-[430px]">
            {model.image ? <Image src={model.image} alt={`${model.name} manufacturer product image`} fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-contain p-8" /> :
              <div className="text-center"><span className="text-6xl font-semibold text-[#48439B]">POCO</span><p className="mt-3 text-sm text-slate-500">Product image pending confirmation</p></div>}
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#48439B]">{model.brand} wholesale · 20 phones per carton</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#18243B] sm:text-5xl">{model.name}</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">{model.introduction}</p>
            <p className="mt-5 text-sm leading-6 text-slate-600">{variants.length} memory {variants.length === 1 ? 'option' : 'options'} available for enquiry. Choose the exact variant below to see its carton price or request a quote.</p>
            <a href="#offers" className="mt-7 inline-flex w-fit items-center justify-center rounded-xl bg-[#48439B] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#38337e]">View carton options</a>
          </div>
        </header>

        <section id="offers" className="mt-12 scroll-mt-28">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#48439B]">Choose your variant</p>
            <h2 className="mt-2 text-3xl font-semibold text-[#18243B]">Carton options</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Each offer covers 20 phones of one memory configuration. Displayed prices are indicative; we confirm stock and the final quote before payment.</p>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {variants.map(offer => <article id={offer.offerId.toLowerCase()} key={offer.offerId} className="scroll-mt-28 rounded-[1.5rem] border border-[#E3E6EF] bg-white p-6 shadow-[0_10px_35px_rgba(24,36,59,.04)] sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-xs font-semibold uppercase tracking-wider text-[#48439B]">Offer {offer.offerId}</p><h3 className="mt-1 text-2xl font-semibold text-[#18243B]">{offer.ramStorage}</h3></div>
                <span className="rounded-full bg-[#F3F4FA] px-3 py-1.5 text-xs font-semibold text-[#48439B]">20 phones</span>
              </div>
              <div className="mt-6 border-y border-[#E8EAF2] py-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Carton price</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[#18243B]">{offer.cartonNgn === null ? 'Contact for pricing' : naira(offer.cartonNgn)}</p>
                {offer.perPhoneNgn !== null && <p className="mt-1 text-sm text-slate-600">{naira(offer.perPhoneNgn)} per phone equivalent</p>}
              </div>
              <div className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
                <p><strong className="font-semibold text-[#18243B]">Colour options:</strong> {offer.colors.join(', ')}</p>
                {offer.supplierNote && <p><strong className="font-semibold text-[#18243B]">Supplier note:</strong> {offer.supplierNote}</p>}
                {offer.variantConfirmationRequired && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">Exact variant awaiting supplier confirmation.</p>}
              </div>
              <Link href={`?offer=${offer.offerId}#wholesale-enquiry`} className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-[#48439B] px-5 py-3 text-sm font-bold text-[#48439B] transition hover:bg-[#F3F2FD]">{offer.cartonNgn === null ? 'Ask for pricing' : 'Enquire about this carton'}</Link>
            </article>)}
          </div>
        </section>

        <div className="mt-10"><ResellerCalculator offers={variants} /></div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.72fr)]">
          <section className="rounded-[1.5rem] border border-[#E3E6EF] bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-[#18243B]">About this model</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {model.specifications.map(spec => <li key={spec} className="flex gap-3 text-sm leading-6 text-[#18243B]"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#48439B]" />{spec}</li>)}
            </ul>
            <p className="mt-6 text-sm leading-6 text-slate-600">{model.buyerNote}</p>
            {model.sourceUrl ? <p className="mt-4 text-xs leading-5 text-slate-500">Model specifications checked against <a href={model.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#48439B] underline">Xiaomi’s specification page</a>. Regional features and carton contents are confirmed with the supplier.</p> : <p className="mt-4 text-xs text-amber-800">Manufacturer specification and model code await supplier confirmation.</p>}
          </section>
          <aside className="rounded-[1.5rem] border border-[#E3E6EF] bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-[#18243B]">Before you order</h2>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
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
