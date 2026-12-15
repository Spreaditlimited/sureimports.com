import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { wholesaleModels } from '@/lib/shop/wholesale/models';

const naira = (value: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 0,
}).format(value);

export default function RelatedWholesalePhones({ currentSlug, offers }: {
  currentSlug: string;
  offers: WholesaleOffer[];
}) {
  const currentOffers = offers.filter(offer => offer.modelSlug === currentSlug);
  if (!currentOffers.length) return null;
  const currentPrices = currentOffers.flatMap(offer => offer.cartonNgn === null ? [] : [offer.cartonNgn]);
  const currentPrice = currentPrices.length ? Math.min(...currentPrices) : null;
  const currentBrand = wholesaleModels[currentSlug]?.brand;
  const byModel = new Map<string, WholesaleOffer>();

  for (const offer of offers) {
    if (offer.modelSlug === currentSlug || offer.variantConfirmationRequired || !offer.image) continue;
    const saved = byModel.get(offer.modelSlug);
    if (!saved || (offer.cartonNgn !== null && (saved.cartonNgn === null || offer.cartonNgn < saved.cartonNgn)))
      byModel.set(offer.modelSlug, offer);
  }

  const related = [...byModel.values()]
    .sort((a, b) => {
      const score = (offer: WholesaleOffer) =>
        (currentPrice !== null && offer.cartonNgn !== null
          ? Math.abs(Math.log(offer.cartonNgn / currentPrice)) : 1.5) +
        (offer.brand === currentBrand ? 0 : 0.2);
      return score(a) - score(b) || a.model.localeCompare(b.model);
    })
    .slice(0, 4);

  if (!related.length) return null;

  return <section aria-labelledby="related-wholesale-title" className="mt-12 border-t border-[var(--si-border)] pt-10">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">Keep comparing</p>
        <h2 id="related-wholesale-title" className="mt-2 text-2xl font-semibold text-[var(--si-ink)]">Other phones you may like</h2>
      </div>
      <Link href="/shop/wholesale" className="text-sm font-semibold text-[var(--si-accent)] underline underline-offset-4">All wholesale phones</Link>
    </div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {related.map(offer => <article key={offer.modelSlug} className="overflow-hidden rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] shadow-[0_12px_32px_rgba(24,36,59,.04)]">
        <div className="relative h-44 bg-[var(--si-inset)]">
          <Image src={offer.image!} alt={`${offer.model} manufacturer product image`} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" className="object-contain" />
        </div>
        <div className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--si-accent)]">{offer.brand} · 20 per carton</p>
          <h3 className="mt-2 text-lg font-semibold text-[var(--si-ink)]">{wholesaleModels[offer.modelSlug]?.name ?? offer.model}</h3>
          <p className="mt-3 text-xs text-[var(--si-muted)]">{offer.cartonNgn === null ? '20-phone carton' : 'Indicative carton price from'}</p>
          <p className="mt-1 text-xl font-bold text-[var(--si-ink)]">{offer.cartonNgn === null ? 'Contact for pricing' : naira(offer.cartonNgn)}</p>
          <Link href={`/shop/wholesale/${offer.modelSlug}`} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--si-accent)] hover:underline hover:underline-offset-4">
            View phone <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </article>)}
    </div>
  </section>;
}
