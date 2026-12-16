'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';
import { WHOLESALE_CARTON_RESUME_PATH } from '@/lib/auth/loginRedirect';
import type { WholesaleOffer } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE, summarizeCarton } from '@/lib/shop/wholesale/carton';
import { clearWholesaleCartonDraft, readWholesaleCartonDraft, saveWholesaleCartonDraft } from '@/lib/shop/wholesale/cartonDraft';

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
  const { user, checkAuth } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [resumeNotice, setResumeNotice] = useState(false);
  const [signInRequired, setSignInRequired] = useState(false);
  const [submitted, setSubmitted] = useState<{ requestNumber: string; accountSetupRequired: boolean; emailWarnings?: string[] } | null>(null);
  const requestKey = useRef<string | null>(null);
  const summary = summarizeCarton(rows, offers);
  const remaining = CARTON_SIZE - summary.quantity;
  const canSend = summary.valid && summary.quantity === CARTON_SIZE;
  const accountMismatch = Boolean(user && email && user.userEmail.toLowerCase() !== email.toLowerCase());

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('resumeCarton') !== '1') return;
    const draft = readWholesaleCartonDraft();
    if (!draft) {
      setSubmitError('Your saved carton has expired. Please rebuild it to continue.');
      return;
    }
    const restored = draft.rows.map((row, index) => ({ ...row, id: index + 1 }));
    const restoredSummary = summarizeCarton(restored, offers);
    if (!restoredSummary.valid || restoredSummary.quantity !== CARTON_SIZE) {
      clearWholesaleCartonDraft();
      setSubmitError('Some phone options have changed. Please rebuild your carton.');
      return;
    }
    setRows(restored);
    nextId.current = restored.length + 1;
    setName(draft.name);
    setEmail(draft.email);
    setWhatsappNumber(draft.whatsappNumber);
    requestKey.current = draft.requestKey;
    setResumeNotice(true);
  }, [offers]);

  useEffect(() => {
    if (!signInRequired) return;
    const refreshAccount = () => {
      void checkAuth().then(valid => {
        if (valid) {
          setSignInRequired(false);
          setSubmitError('');
          setResumeNotice(true);
        }
      });
    };
    window.addEventListener('focus', refreshAccount);
    return () => window.removeEventListener('focus', refreshAccount);
  }, [signInRequired, checkAuth]);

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

  async function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend || submitting) return;
    if (accountMismatch) {
      setSubmitError(`This carton was started with ${email}. Sign in using that account to continue.`);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      requestKey.current ||= crypto.randomUUID();
      const response = await fetch('/api/shop/wholesale/requests', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ requestKey: requestKey.current,
          name,
          email: user?.userEmail || email, whatsappNumber,
          lines: rows.map(({ offerId, color, quantity }) => ({ offerId, color, quantity })) }),
      });
      const data = await response.json();
      if (response.status === 409 && data.code === 'SIGN_IN_REQUIRED') {
        const saved = saveWholesaleCartonDraft({ name, email: user?.userEmail || email,
          whatsappNumber, requestKey: requestKey.current,
          rows: rows.map(({ offerId, color, quantity }) => ({ offerId, color, quantity })) });
        if (saved) {
          // Reload the auth boundary so the login form and post-login carton use fresh session state.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign(`/auth/login?next=${encodeURIComponent(WHOLESALE_CARTON_RESUME_PATH)}`);
          return;
        }
        setSignInRequired(true);
        throw new Error('Your browser could not save this carton for sign-in. Open sign-in in another tab, then return here to send it.');
      }
      if (!response.ok) throw new Error(data.message || 'Could not save your request.');
      clearWholesaleCartonDraft();
      setSubmitted(data);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not save your request.');
    } finally { setSubmitting(false); }
  }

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
      {submitted ? <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"><strong>Request {submitted.requestNumber} received.</strong><p className="mt-2">We will review your carton and email you when the quote is ready. No payment is due yet.</p>{submitted.accountSetupRequired && <p className="mt-2">Check your email for the link to set up your account.</p>}{submitted.emailWarnings?.length ? <p className="mt-2">One or more emails are delayed. Save this request number and contact Support if the account link does not arrive.</p> : null}</div> : <form onSubmit={submitRequest} className="mt-6 space-y-3">
        {resumeNotice && <p role="status" className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-100">Your carton was restored. Review it, then send it for review.</p>}
        <label className="block text-sm font-semibold text-[var(--si-ink)]">Full name<input required minLength={2} maxLength={191} value={name} onChange={event => setName(event.target.value)} placeholder={user ? `${user.userFirstname || ''} ${user.userLastname || ''}`.trim() : ''} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-[var(--si-ink)]" /></label>
        {!user && <label className="block text-sm font-semibold text-[var(--si-ink)]">Email<input required type="email" value={email} onChange={event => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-[var(--si-ink)]" /></label>}
        {user && <p className="text-xs text-[var(--si-muted)]">We will email {user.userEmail} about this request.</p>}
        <label className="block text-sm font-semibold text-[var(--si-ink)]">WhatsApp number<input required type="tel" minLength={10} maxLength={24} value={whatsappNumber} onChange={event => setWhatsappNumber(event.target.value)} placeholder="For stock and delivery follow-up" className="mt-1.5 w-full rounded-xl border border-[var(--si-border)] bg-[var(--si-surface)] px-4 py-3 text-[var(--si-ink)]" /></label>
        {accountMismatch && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">This carton was started with {email}. You are signed in as {user?.userEmail}.</p>}
        {submitError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{submitError}</p>}
        {signInRequired && <Link href="/auth/login" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--si-accent)] underline">Open sign-in in another tab</Link>}
        <button type="submit" disabled={!canSend || submitting || accountMismatch} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--si-primary)] px-5 py-3 text-sm font-bold text-[var(--si-on-primary)] transition hover:brightness-95 disabled:opacity-50">{submitting ? 'Saving request…' : canSend ? 'Send for review' : 'Complete 20 phones'}</button>
        <p className="text-xs leading-5 text-[var(--si-muted)]">Submitting this carton does not reserve stock or create a payment obligation.</p>
      </form>}
      <Link href="/shop/wholesale" className="mt-4 inline-block text-sm font-semibold text-[var(--si-accent)] underline underline-offset-4">Back to wholesale offers</Link>
    </aside>
  </div>;
}
