'use client';

import { useEffect, useState } from 'react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';

const naira = (amount: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 0,
}).format(amount);

export default function ResellerCalculator({ offers }: { offers: WholesaleOffer[] }) {
  const [offerId, setOfferId] = useState(offers[0].offerId);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('offer') ??
      window.location.hash.slice(1).toUpperCase();
    if (offers.some(item => item.offerId === requested)) setOfferId(requested);
  }, [offers]);

  const offer = offers.find(item => item.offerId === offerId) ?? offers[0];
  const shownPrice = offer.cartonNgn === null ? '' : ` The listed carton price is ${naira(offer.cartonNgn)}.`;
  const message = `Hello Sure Imports. I am interested in a 20-phone carton of ${offer.model} ${offer.ramStorage}, offer ${offer.offerId}.${shownPrice} Please confirm availability, the exact variant, colour options, final price and delivery terms.`;
  const whatsapp = `https://wa.me/message/CUR7YKW3K3RBA1?text=${encodeURIComponent(message)}`;

  return <section id="wholesale-enquiry" className="scroll-mt-28 rounded-[1.75rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 shadow-[0_14px_40px_rgba(24,36,59,.05)] sm:p-8">
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.65fr)] lg:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">Ready to enquire?</p>
        <h2 className="mt-2 text-2xl font-semibold text-[var(--si-ink)]">Ask about this carton</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--si-muted)]">Choose your memory variant. We will confirm stock, colours and the final quote before payment.</p>
        <label className="mt-5 block max-w-xl text-sm font-semibold text-[var(--si-ink)]">Memory variant
          <select value={offerId} onChange={event => setOfferId(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-sm text-[var(--si-ink)]">
            {offers.map(item => <option key={item.offerId} value={item.offerId}>{item.ramStorage} · {item.offerId}</option>)}
          </select>
        </label>
      </div>
      <div className="rounded-2xl bg-[var(--si-soft)] p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-muted)]">20 phones per carton</p>
        <p className="mt-2 text-2xl font-bold text-[var(--si-ink)]">{offer.cartonNgn === null ? 'Contact for pricing' : naira(offer.cartonNgn)}</p>
        {offer.perPhoneNgn !== null && <p className="mt-1 text-sm text-[var(--si-muted)]">{naira(offer.perPhoneNgn)} per phone equivalent</p>}
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3.5 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95">Chat on WhatsApp</a>
      </div>
    </div>
  </section>;
}
