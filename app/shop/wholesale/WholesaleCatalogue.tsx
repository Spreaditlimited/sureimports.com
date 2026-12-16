'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';

const naira = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value);
const storage = (value: string) => value.split('+')[1]?.trim().toUpperCase() || '';
export default function WholesaleCatalogue({ offers }: { offers: WholesaleOffer[] }) {
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [brand, setBrand] = useState('all');
  const [ram, setRam] = useState('all');
  const [capacity, setCapacity] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('recommended');
  const recommendedOrder = useMemo(() => new Map(offers.map((offer, index) => [offer.offerId, index])), [offers]);
  const ramOptions = useMemo(() => [...new Set(offers.map((o) => o.ramStorage.split('+')[0]))].sort((a,b) => Number(a)-Number(b)), [offers]);
  const storageOptions = useMemo(() => [...new Set(offers.map((o) => storage(o.ramStorage)))].sort((a,b) => Number(a.replace(/\D/g,''))-Number(b.replace(/\D/g,''))), [offers]);
  const filtered = useMemo(() => offers.filter((offer) => {
    const text = `${offer.model} ${offer.ramStorage} ${offer.brand} ${offer.offerId}`.toLowerCase();
    return (!submitted || text.includes(submitted.toLowerCase())) &&
      (brand === 'all' || offer.brand === brand) &&
      (ram === 'all' || offer.ramStorage.split('+')[0] === ram) &&
      (capacity === 'all' || storage(offer.ramStorage) === capacity) &&
      (!maxPrice || (offer.cartonNgn !== null && offer.cartonNgn <= Number(maxPrice)));
  }).sort((a,b) => {
    if (sort === 'recommended') return (recommendedOrder.get(a.offerId) ?? Infinity) - (recommendedOrder.get(b.offerId) ?? Infinity);
    if (sort === 'model') return a.model.localeCompare(b.model) || a.ramStorage.localeCompare(b.ramStorage);
    if (a.cartonNgn === null) return b.cartonNgn === null ? a.model.localeCompare(b.model) : 1;
    if (b.cartonNgn === null) return -1;
    return sort === 'price-high' ? b.cartonNgn-a.cartonNgn : a.cartonNgn-b.cartonNgn;
  }), [offers, submitted, brand, ram, capacity, maxPrice, sort, recommendedOrder]);

  return <section id="wholesale-offers" className="mx-auto max-w-[1440px] scroll-mt-28 px-4 py-12 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--si-accent)]">Wholesale phone catalog</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--si-ink)]">Find your next carton</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--si-muted)]">Choose a total of 20 phones. You can mix models, memory options and colours, subject to supplier availability. The prices below are for 20 phones of the exact listed offer.</p></div>
      <p className="rounded-full border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-2 text-sm font-semibold text-[var(--si-accent)]">{filtered.length} of {offers.length} offers</p>
    </div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-5 sm:p-6">
      <div><h3 className="text-lg font-semibold text-[var(--si-ink)]">Want different phones in one carton?</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--si-muted)]">Choose models, colours and quantities, and see your phone total where prices are available. We confirm stock and the final quote before payment.</p></div>
      <Link href="/shop/wholesale/build-carton" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95">Build a mixed carton</Link>
    </div>
    <div className="mt-7 rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-4 shadow-[0_14px_45px_rgba(24,36,59,.06)] sm:p-6">
      <CatalogueSearch label="Search wholesale phones" placeholder="Search model or storage…" value={search} onChange={setSearch} onClear={() => {setSearch('');setSubmitted('')}} helper="Search a phone model, RAM or storage to narrow the carton offers." action="/shop/wholesale" onSubmit={(event) => {event.preventDefault();setSubmitted(search.trim())}} />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-xs font-semibold text-[var(--si-muted)]">Brand<select value={brand} onChange={(event)=>setBrand(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"><option value="all">All brands</option><option>Redmi</option><option>POCO</option><option>Xiaomi</option></select></label>
        <label className="text-xs font-semibold text-[var(--si-muted)]">RAM<select value={ram} onChange={(event)=>setRam(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"><option value="all">Any RAM</option>{ramOptions.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="text-xs font-semibold text-[var(--si-muted)]">Storage<select value={capacity} onChange={(event)=>setCapacity(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"><option value="all">Any storage</option>{storageOptions.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="text-xs font-semibold text-[var(--si-muted)]">Maximum displayed price<input value={maxPrice} onChange={(event)=>setMaxPrice(event.target.value)} type="number" min="0" step="1000" placeholder="Any price" className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]" /></label>
        <label className="text-xs font-semibold text-[var(--si-muted)]">Order by<select value={sort} onChange={(event)=>setSort(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-3 py-3 text-sm text-[var(--si-ink)]"><option value="recommended">Recommended</option><option value="price-low">Lowest carton price</option><option value="price-high">Highest carton price</option><option value="model">Model name</option></select></label>
      </div>
    </div>
    <p className="mt-5 text-xs leading-5 text-[var(--si-muted)]">Displayed full-carton prices are indicative for 20 phones of the listed offer. You may combine offers in one 20-phone carton; we check stock and send a final itemised quote.</p>
    {filtered.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(offer=><article key={offer.offerId} className="group overflow-hidden rounded-[1.5rem] border border-[var(--si-border)] bg-[var(--si-surface)] shadow-[0_14px_40px_rgba(24,36,59,.05)] transition hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(24,36,59,.1)]">
      <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[var(--si-inset)]">{offer.image ? <Image src={offer.image} alt={`${offer.model} manufacturer product image`} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-contain" /> : <span className="text-5xl font-semibold tracking-tight text-[var(--si-accent)]">POCO</span>}<span className="absolute left-4 top-4 rounded-full bg-[var(--si-surface)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--si-accent)] shadow-sm">20 phones / carton</span></div>
      <div className="p-5"><div className="flex items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--si-accent)]">{offer.brand} · {offer.offerId}</p><span className="text-xs text-[var(--si-muted)]">Global offer</span></div><h3 className="mt-2 text-xl font-semibold text-[var(--si-ink)]">{offer.model}</h3><p className="mt-1 text-sm text-[var(--si-muted)]">{offer.ramStorage.replace('+','GB RAM · ').replace('GBGB','GB')} storage</p>
      <div className="mt-4 border-t border-[var(--si-border)] pt-4">{offer.cartonNgn !== null && offer.perPhoneNgn !== null ? <><p className="text-xs font-medium uppercase tracking-wider text-[var(--si-muted)]">Indicative carton price · this offer only</p><p className="mt-1 text-2xl font-bold tracking-tight text-[var(--si-ink)]">{naira(offer.cartonNgn)}</p><p className="mt-1 text-sm text-[var(--si-muted)]">{naira(offer.perPhoneNgn)} per phone equivalent</p></> : <><p className="text-xs font-medium uppercase tracking-wider text-[var(--si-muted)]">Wholesale carton</p><p className="mt-1 text-xl font-bold text-[var(--si-ink)]">Contact for pricing</p><p className="mt-1 text-sm text-[var(--si-muted)]">Ask us for a current 20-phone carton quote.</p></>}</div>
      {offer.variantConfirmationRequired ? <p className="mt-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200">Exact variant awaiting supplier confirmation</p> : <p className="mt-3 text-xs text-[var(--si-muted)]">{offer.availability==='UNAVAILABLE'?'Currently unavailable · ask about restock':offer.availability==='AVAILABLE'?'Supplier availability recently checked':'Stock and colour mix confirmed on enquiry'}</p>}
      <Link href={`/shop/wholesale/${offer.modelSlug}?offer=${offer.offerId}`} className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[var(--si-primary)] px-4 py-3 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95">View this offer</Link></div>
    </article>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-[var(--si-border)] bg-[var(--si-surface)] p-10 text-center text-[var(--si-muted)]">No offers match those filters. Try another model or price range.</div>}
  </section>;
}
