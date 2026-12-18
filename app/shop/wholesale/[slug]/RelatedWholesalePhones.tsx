import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { getWholesaleModels } from '@/lib/shop/wholesale/catalogue';
export default async function RelatedWholesalePhones({
  currentSlug,
  offers,
}: {
  currentSlug: string;
  offers: WholesaleOffer[];
}) {
  const wholesaleModels = await getWholesaleModels();
  const currentOffers = offers.filter(
    (offer) => offer.modelSlug === currentSlug,
  );
  if (!currentOffers.length) return null;
  const currentPrices = currentOffers.flatMap((offer) =>
    offer.cartonNgn === null ? [] : [offer.cartonNgn],
  );
  const currentPrice = currentPrices.length ? Math.min(...currentPrices) : null;
  const currentBrand = wholesaleModels[currentSlug]?.brand;
  const byModel = new Map<string, WholesaleOffer>();
  for (const offer of offers) {
    if (
      offer.modelSlug === currentSlug ||
      offer.variantConfirmationRequired ||
      !offer.image
    )
      continue;
    const saved = byModel.get(offer.modelSlug);
    if (
      !saved ||
      (offer.cartonNgn !== null &&
        (saved.cartonNgn === null || offer.cartonNgn < saved.cartonNgn))
    )
      byModel.set(offer.modelSlug, offer);
  }
  const related = [...byModel.values()]
    .sort((a, b) => {
      const score = (offer: WholesaleOffer) =>
        (currentPrice !== null && offer.cartonNgn !== null
          ? Math.abs(Math.log(offer.cartonNgn / currentPrice))
          : 1.5) + (offer.brand === currentBrand ? 0 : 0.2);
      return score(a) - score(b) || a.model.localeCompare(b.model);
    })
    .slice(0, 4);
  if (!related.length) return null;
  return (
    <section
      aria-labelledby="related-wholesale-title"
      className="mt-12 border-t border-[var(--si-border)] pt-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
              field="text_de9bfb44"
              fallback="Different phone models"
            />
          </p>
          <h2
            id="related-wholesale-title"
            className="mt-2 text-2xl font-semibold text-[var(--si-ink)]"
          >
            <CommerceCopy
              document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
              field="text_c70f0fab"
              fallback="Other phones you may like"
            />
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--si-muted)]">
            <CommerceCopy
              document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
              field="text_7be127ae"
              fallback="These are different models with their own listed offers. Ask us about combining them in one 20-phone carton."
            />
          </p>
        </div>
        <CommerceLink
          href="/shop/wholesale"
          className="text-sm font-semibold text-[var(--si-accent)] underline underline-offset-4"
          document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
        >
          <CommerceCopy
            document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
            field="text_9e681941"
            fallback="All wholesale phones"
          />
        </CommerceLink>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {related.map((offer) => (
          <article
            key={offer.modelSlug}
            className="overflow-hidden rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] shadow-[0_12px_32px_rgba(24,36,59,.04)]"
          >
            <div className="relative h-44 bg-[var(--si-inset)]">
              <Image
                src={offer.image!}
                alt={`${offer.model} manufacturer product image`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                className="object-contain"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--si-accent)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
                  field="text_316a2a95"
                  fallback="{s0} · 20 per carton"
                  slots={{
                    s0: offer.brand,
                  }}
                />
              </p>
              <h3 className="mt-2 text-lg font-semibold text-[var(--si-ink)]">
                {wholesaleModels[offer.modelSlug]?.name ?? offer.model}
              </h3>
              <p className="mt-3 text-xs text-[var(--si-muted)]">
                <CommerceCopy
                  document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
                  field="text_e4a957e6"
                  fallback="A different model · can be requested in a mixed carton"
                />
              </p>
              <Link
                href={`/shop/wholesale/${offer.modelSlug}?offer=${offer.offerId}`}
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--si-accent)] hover:underline hover:underline-offset-4"
              >
                <CommerceCopy
                  document="ui.app.shop.wholesale.slug.RelatedWholesalePhones"
                  field="text_85a6164a"
                  fallback="View this model {s0}"
                  slots={{
                    s0: <ArrowUpRight size={16} aria-hidden="true" />,
                  }}
                />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
