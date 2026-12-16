'use client';

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE, summarizeCarton } from '@/lib/shop/wholesale/carton';

type Row = { id: number; offerId: string; color: string; quantity: number };
const naira = (amount: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 0,
}).format(amount);

export default function CartonBuilder({ offers, initialOfferId }: {
  offers: WholesaleOffer[];
  initialOfferId?: string;
}) {
  const firstOffer = offers.find(offer => offer.perPhoneNgn !== null && offer.availability !== 'UNAVAILABLE') ?? offers[0];
  const [rows, setRows] = useState<Row[]>(initialOfferId ? [{ id: 1, offerId: initialOfferId, color: '', quantity: 1 }] : []);
  const nextId = useRef(initialOfferId ? 2 : 1);
  const byId = useMemo(() => new Map(offers.map(offer => [offer.offerId, offer])), [offers]);
  const summary = summarizeCarton(rows, offers);
  const remaining = CARTON_SIZE - summary.quantity;
  const canSend = summary.valid && summary.quantity === CARTON_SIZE;

  function updateRow(id: number, change: Partial<Row>) {
    setRows(current => current.map(row => row.id !== id ? row : {
      ...row, ...change, color: change.offerId ? '' : change.color ?? row.color,
    }));
  }

  function addRow() {
    if (!firstOffer || remaining <= 0) return;
    const id = nextId.current++;
    setRows(current => [...current, { id, offerId: firstOffer.offerId, color: '', quantity: 1 }]);
  }

  const message = canSend ? [
    'Hello Sure Imports. I have built a wholesale carton of 20 phones:',
    ...rows.map((row, index) => {
      const offer = byId.get(row.offerId)!;
      return `${index + 1}. ${offer.model} ${offer.ramStorage} (${offer.offerId}) — ${row.quantity} × ${row.color || 'any available colour'}${offer.perPhoneNgn === null ? ' — price to confirm' : ` — ${naira(offer.perPhoneNgn * row.quantity)} indicative`}${offer.availability === 'UNAVAILABLE' ? ' — stock unavailable now' : ''}`;
    }),
    summary.totalNgn === null ? 'Phone total: please confirm the complete mixed-carton quote.' : `Indicative phone total: ${naira(summary.totalNgn)}.`,
    'Please confirm each model, colour and quantity with the supplier, then send the final itemised quote including delivery before payment.',
  ].join('\n') : '';
  const whatsappHref = `https://wa.me/message/CUR7YKW3K3RBA1?text=${encodeURIComponent(message)}`;

  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.42fr)] lg:items-start">
    <div className="space-y-4">
      <div className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-xl font-semibold text-[var(--si-ink)]">Choose your phones</h2><p className="mt-1 text-sm leading-6 text-[var(--si-muted)]">Add any listed model, choose a colour and set its quantity. Repeat a model to request more than one colour.</p></div>
          <span className="rounded-full border border-[var(--si-border)] bg-[var(--si-canvas)] px-3 py-1.5 text-sm font-semibold text-[var(--si-accent)]">{summary.quantity} / {CARTON_SIZE} phones</span>
        </div>
      </div>

      {rows.map((row, index) => {
        const offer = byId.get(row.offerId)!;
        const priced = offer.perPhoneNgn !== null;
        return <div key={row.id} className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 sm:p-6">
          <div className="flex items-start gap-4">
            {offer.image && <div className="relative h-16 w-16 shrink-0 rounded-xl bg-[var(--si-inset)]"><Image src={offer.image} alt="" fill sizes="64px" className="object-contain p-1" /></div>}
            <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-[var(--si-accent)]">Phone {index + 1}</p><h3 className="mt-1 font-semibold text-[var(--si-ink)]">{offer.model}</h3><p className="text-xs text-[var(--si-muted)]">{offer.ramStorage} · {offer.offerId}</p></div>
            <button type="button" onClick={() => setRows(current => current.filter(item => item.id !== row.id))} aria-label={`Remove ${offer.model} row ${index + 1}`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--si-border)] text-[var(--si-muted)] hover:text-[var(--si-ink)]"><Trash2 size={17} aria-hidden="true" /></button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,.7fr)_110px]">
            <label className="text-xs font-semibold text-[var(--si-muted)]">Model and memory<select value={row.offerId} onChange={event => updateRow(row.id, { offerId: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]">{offers.map(option => <option key={option.offerId} value={option.offerId}>{option.model} · {option.ramStorage} · {option.perPhoneNgn !== null ? naira(option.perPhoneNgn) : 'Quote needed'}{option.availability === 'UNAVAILABLE' ? ' · unavailable now' : ''}</option>)}</select></label>
            <label className="text-xs font-semibold text-[var(--si-muted)]">Colour<select value={row.color} onChange={event => updateRow(row.id, { color: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"><option value="">Any available colour</option>{offer.colors.map(color => <option key={color} value={color}>{color}</option>)}</select></label>
            <label className="text-xs font-semibold text-[var(--si-muted)]">Quantity<input type="number" min="1" max={CARTON_SIZE} step="1" inputMode="numeric" value={row.quantity} onChange={event => updateRow(row.id, { quantity: Number(event.target.value) })} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]" /></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--si-border)] pt-4 text-sm">
            <span className="text-[var(--si-muted)]">{priced ? `${naira(offer.perPhoneNgn!)} per phone · indicative` : offer.availability === 'UNAVAILABLE' ? 'Currently unavailable · ask us about alternatives' : 'Price confirmed on enquiry'}</span>
            <strong className="text-[var(--si-ink)]">{priced && Number.isInteger(row.quantity) && row.quantity > 0 ? naira(offer.perPhoneNgn! * row.quantity) : 'Quote needed'}</strong>
          </div>
        </div>;
      })}

      <button type="button" onClick={addRow} disabled={!firstOffer || remaining <= 0} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-5 text-sm font-bold text-[var(--si-accent)] hover:border-[var(--si-primary)] hover:bg-[var(--si-soft)] disabled:cursor-not-allowed disabled:opacity-50"><Plus size={18} aria-hidden="true" /> Add another phone</button>
      {!rows.length && <p className="text-sm text-[var(--si-muted)]">Start by adding a phone. Your carton needs exactly 20 phones in total.</p>}
      <p className="text-xs leading-5 text-[var(--si-muted)]">Colours shown are supplier options, not live stock. We confirm the exact mix before accepting payment.</p>
    </div>

    <aside className="rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 shadow-[var(--si-shadow)] sm:p-6 lg:sticky lg:top-24" aria-live="polite">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--si-accent)]">Your carton</p>
      <h2 className="mt-2 text-2xl font-semibold text-[var(--si-ink)]">Order summary</h2>
      <div className="mt-5 flex justify-between border-b border-[var(--si-border)] pb-4 text-sm"><span className="text-[var(--si-muted)]">Phones selected</span><strong className="text-[var(--si-ink)]">{summary.quantity} of {CARTON_SIZE}</strong></div>
      {!summary.valid && <p role="alert" className="mt-4 text-sm font-semibold text-rose-700 dark:text-rose-300">Check each quantity and keep the carton at 20 phones.</p>}
      {summary.valid && remaining > 0 && <p className="mt-4 text-sm text-[var(--si-muted)]">Add {remaining} more {remaining === 1 ? 'phone' : 'phones'} to complete your carton.</p>}
      <div className="mt-5"><p className="text-xs font-semibold uppercase tracking-wider text-[var(--si-muted)]">{summary.totalNgn !== null ? 'Indicative phone total' : 'Priced phones subtotal'}</p><p className="mt-1 text-3xl font-bold tracking-tight text-[var(--si-ink)]">{naira(summary.knownSubtotalNgn)}</p></div>
      {summary.needsQuote && <p className="mt-3 text-sm leading-6 text-[var(--si-muted)]">At least one selected offer needs a price or stock check, so the complete phone total is available by quote.</p>}
      <p className="mt-4 text-sm leading-6 text-[var(--si-muted)]">Delivery to your address is confirmed separately. The final payable amount follows our supplier stock check and itemised quote.</p>
      {canSend ? <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-center text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95">{summary.needsQuote ? 'Request itemised quote' : 'Send carton for review'}</a> : <span className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-center text-sm font-bold text-[var(--si-on-primary)] opacity-50">Complete 20 phones to continue</span>}
      <Link href="/shop/wholesale" className="mt-4 inline-block text-sm font-semibold text-[var(--si-accent)] underline underline-offset-4">Back to wholesale offers</Link>
    </aside>
  </div>;
}
