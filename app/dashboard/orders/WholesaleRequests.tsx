'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Line = { offerId: string; model: string; ramStorage: string; color: string; quantity: number; unitNgn: number | null; totalNgn: number | null };
type Quote = { version: number; lines: Line[]; phoneTotalNgn: number; deliveryNgn: number; grandTotalNgn: number; note: string | null; status: string; sentAt: string };
type WholesaleRequest = { id: string; requestNumber: string; lines: Line[]; indicativePhoneTotalNgn: number | null; status: string; currentQuoteVersion: number; invoiceId: string | null; createdAt: string; quotes: Quote[] };
const naira = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

export default function WholesaleRequests() {
  const [requests, setRequests] = useState<WholesaleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/shop/wholesale/requests', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not load wholesale requests.');
      setRequests(data.requests);
      setError('');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load wholesale requests.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function decide(id: string, version: number, decision: 'APPROVE_AND_REQUEST_INVOICE' | 'REQUEST_CHANGES') {
    const note = decision === 'REQUEST_CHANGES' ? window.prompt('What would you like us to change?') : undefined;
    if (decision === 'REQUEST_CHANGES' && note === null) return;
    setBusyId(id); setError('');
    try {
      const response = await fetch(`/api/shop/wholesale/requests/${id}/decision`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ version, decision, note: note || '' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not save your decision.');
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save your decision.'); }
    finally { setBusyId(''); }
  }

  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold text-slate-950 dark:text-white">Shop wholesale requests</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Review your carton, quotes and invoices in one place.</p></div><Link href="/shop/wholesale/build-carton" className="rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white">Build a carton</Link></div>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
    {loading ? <p className="text-sm text-slate-500">Loading requests…</p> : requests.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">You have no wholesale requests yet.</div> : requests.map(item => {
      const quote = item.quotes.find(entry => entry.version === item.currentQuoteVersion);
      return <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap justify-between gap-3"><div><h3 className="text-lg font-bold text-slate-950 dark:text-white">{item.requestNumber}</h3><p className="text-xs text-slate-500">Submitted {new Date(item.createdAt).toLocaleDateString('en-GB')}</p></div><span className="h-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">{item.status.replaceAll('_', ' ')}</span></div>
        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">{(quote?.lines || item.lines).map((line, index) => <div key={`${line.offerId}-${line.color}-${index}`} className="flex justify-between gap-3 text-sm"><span>{line.quantity} × {line.model} {line.ramStorage} · {line.color || 'Any available colour'}</span><span className="font-semibold">{line.totalNgn == null ? 'Quote pending' : naira(line.totalNgn)}</span></div>)}</div>
        {quote ? <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800"><p className="font-bold">Quote version {quote.version} · {quote.status.replaceAll('_', ' ')}</p><div className="mt-2 flex justify-between"><span>Phones</span><strong>{naira(quote.phoneTotalNgn)}</strong></div><div className="mt-1 flex justify-between"><span>Delivery</span><strong>{naira(quote.deliveryNgn)}</strong></div><div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base dark:border-slate-700"><span>Final payable amount</span><strong>{naira(quote.grandTotalNgn)}</strong></div>{quote.note && <p className="mt-3 text-slate-600 dark:text-slate-300">{quote.note}</p>}</div> : <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Indicative phone total: {item.indicativePhoneTotalNgn == null ? 'To be confirmed' : naira(item.indicativePhoneTotalNgn)}. Delivery is confirmed separately.</p>}
        {item.status === 'QUOTE_SENT' && quote?.status === 'SENT' && <div className="mt-5 flex flex-wrap gap-2"><button disabled={busyId === item.id} onClick={() => void decide(item.id, quote.version, 'APPROVE_AND_REQUEST_INVOICE')} className="rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Approve and request invoice</button><button disabled={busyId === item.id} onClick={() => void decide(item.id, quote.version, 'REQUEST_CHANGES')} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-600">Request changes</button></div>}
        {item.invoiceId && <Link href="/dashboard/my-invoices" className="mt-5 inline-block text-sm font-semibold text-indigo-700 underline dark:text-indigo-300">View invoice</Link>}
      </article>;
    })}
  </section>;
}
