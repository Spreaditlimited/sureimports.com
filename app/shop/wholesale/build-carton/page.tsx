import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue } from '@/lib/shop/wholesale/catalogue';
import CartonBuilder from './CartonBuilder';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Build a Mixed Wholesale Phone Carton | Sure Imports',
  description: 'Choose 20 wholesale phones across Redmi, POCO and Xiaomi models, memory options and colours. See an indicative phone total where public prices are available, then confirm stock and delivery.',
  alternates: { canonical: 'https://www.sureimports.com/shop/wholesale/build-carton' },
  openGraph: {
    title: 'Build a Mixed Wholesale Phone Carton | Sure Imports',
    description: 'Choose models, colours and quantities for a 20-phone carton. Review the phone total and request a confirmed quote.',
    url: 'https://www.sureimports.com/shop/wholesale/build-carton',
  },
};

export default async function BuildCartonPage({ searchParams }: {
  searchParams: Promise<{ offer?: string | string[] }>;
}) {
  const { offers } = await getWholesaleCatalogue();
  const query = await searchParams;
  const requested = typeof query.offer === 'string' ? query.offer.toUpperCase() : '';
  const initialOfferId = offers.some(offer => offer.offerId === requested) ? requested : undefined;

  return <>
    <Navbar />
    <main className="min-h-screen bg-[var(--si-canvas)] pb-20" data-si-page-theme="service">
      <JsonLdScript data={generateBreadcrumbSchema([
        { name: 'Home', url: '/' }, { name: 'Shop', url: '/shop' },
        { name: 'Wholesale phones', url: '/shop/wholesale' },
        { name: 'Build a carton', url: '/shop/wholesale/build-carton' },
      ])} />
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-8">
        <Link href="/shop/wholesale" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-2 text-sm font-semibold text-[var(--si-accent)] transition hover:border-[var(--si-primary)] hover:bg-[var(--si-soft)]"><ArrowLeft size={17} aria-hidden="true" /> Back to wholesale phones</Link>
        <header className="mt-7 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--si-accent)]">Wholesale phone shop</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--si-ink)] sm:text-5xl">Build your carton</h1>
          <p className="mt-4 text-base leading-7 text-[var(--si-muted)]">Choose any combination of phone models and colours adding up to 20. We calculate the phone total for publicly priced offers. Supplier availability, delivery and the final amount are confirmed before payment.</p>
        </header>
        <div className="mt-8"><CartonBuilder offers={offers} initialOfferId={initialOfferId} /></div>
      </div>
    </main>
    <Footer />
  </>;
}
