'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  Plus,
  History,
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight as CreditIcon,
  ChevronRight,
  ShoppingBag,
  CreditCard,
  Banknote,
  Clock,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './ui/button';
import { Card } from './ui/card';
import TopUpDialog from './TopUpDialog';
import PayoutRequestDialog from './PayoutRequestDialog';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Loading from '../../loading';
import { toast } from 'sonner';

export default function Wallet() {
  const { user } = useAuth();
  const router = useRouter();
  const [showTopUpDialog, setShowTopUpDialog] = useState(false);
  const [showPayoutRequestDialog, setShowPayoutRequestDialog] = useState(false);
  const [pendingPayout, setPendingPayout] = useState<any>(null);
  const [hasBankDetails, setHasBankDetails] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [statusx, setStatus] = useState<string | null>(null);
  const [customer, setCustomer] = useState<any | null>(null);
  const [transactionsx, setTransaction] = useState<any | null>(null);
  const [debitsData, setDebitsData] = useState<any>({
    debits: [],
    totalDebited: 0,
    count: 0,
  });

  const [activating, setActivating] = useState(false);
  const activationInFlight = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [activationError, setActivationError] = useState<string | null>(null);

  const pidUser = user?.pidUser;
  const email = user?.userEmail;

  const fetchData = useCallback(async () => {
    if (!email) return;
    setError(null);
    try {
      const response = await fetch(
        `/api/paystack/get-customer/${encodeURIComponent(email)}`,
        { cache: 'no-store' },
      );
      const data = await response.json();
      if (
        !response.ok ||
        !['WALLET_READY', 'NO_CUSTOMER', 'NO_ACCOUNT'].includes(data.statusx)
      ) {
        throw new Error(
          data.message || 'Unable to load your wallet. Please try again.',
        );
      }
      setStatus(data.statusx);
      setCustomer(data.customerDetails);
      setTransaction(data.transactionDetails);
      return data.statusx as string;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your wallet. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!pidUser) return;
    // Ancillary requests must not prevent loading or activating the wallet.
    const requests = [
      [
        '/api/payout-request/get-pending',
        (data: any) => setPendingPayout(data.data),
      ],
      [
        '/api/user/check-bank-details',
        (data: any) => setHasBankDetails(data.hasBankDetails),
      ],
      ['/api/wallet-debits', (data: any) => setDebitsData(data.data)],
    ] as const;
    for (const [url, apply] of requests) {
      void fetch(`${url}?pidUser=${encodeURIComponent(pidUser)}`)
        .then((response) => response.json())
        .then((data) => {
          if (data.statusx === 'SUCCESS') apply(data);
        })
        .catch(() => {
          /* Optional details can be retried on the next visit. */
        });
    }
  }, [pidUser]);

  async function activateWallet() {
    if (activationInFlight.current) return;
    activationInFlight.current = true;
    setActivating(true);
    setActivationError(null);
    try {
      const response = await fetch('/api/wallet/activate', { method: 'POST' });
      const data = await response.json();
      if (!response.ok || data.status !== 'READY') {
        throw new Error(
          data.message || 'Wallet activation failed. Please try again.',
        );
      }
      const refreshedStatus = await fetchData();
      if (refreshedStatus === 'WALLET_READY') {
        toast.success('Your wallet is active. You can now fund your account.');
      } else if (refreshedStatus) {
        setActivationError(
          'Your funding account is still being confirmed. Please try again shortly.',
        );
      }
    } catch (err) {
      setActivationError(
        err instanceof Error
          ? err.message
          : 'Wallet activation failed. Please try again.',
      );
    } finally {
      activationInFlight.current = false;
      setActivating(false);
    }
  }

  const [cancellingPayout, setCancellingPayout] = useState(false);
  async function cancelPendingPayout() {
    setCancellingPayout(true);
    try {
      const response = await fetch('/api/payout-request/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pidPayout: pendingPayout.pidPayout }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to cancel withdrawal.');
      setPendingPayout(null);
      await fetchData();
      toast.success('Withdrawal cancelled. The reserved funds are available again.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to cancel withdrawal.');
    } finally { setCancellingPayout(false); }
  }

  const availableBalance = transactionsx?.totalAmount ?? 0;

  const mergedTransactions = [
    ...(transactionsx?.transactions || []).map((tx: any) => ({
      id: `c-${tx.id || tx.reference}`,
      reference: tx.reference,
      type: 'credit',
      title: tx.gateway_response || 'Wallet Top-up',
      amount: Number(tx.amount || 0) / 100,
      createdAt: tx.paid_at || tx.created_at,
    })),
    ...(debitsData?.debits || [])
      .filter(
        (db: any) => String(db.paymentStatus || '').toUpperCase() === 'DEBITED',
      )
      .map((db: any) => ({
        id: `d-${db.txRef || db.id}`,
        type: 'debit',
        title: db.serviceDescription || 'Service Payment',
        amount: Number(db.amount || 0),
        createdAt: db.createdAt,
      })),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  if (loading) return <Loading />;

  if (error)
    return (
      <div className="mx-auto max-w-md space-y-4 p-8 text-center">
        <p role="alert">{error}</p>
        <Button onClick={() => void fetchData()}>Retry loading wallet</Button>
      </div>
    );

  // Activation Screen Redesign
  if (statusx === 'NO_CUSTOMER' || statusx === 'NO_ACCOUNT') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fcfcfd] p-6 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/30">
            <WalletIcon className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Activate Wallet
          </h1>
          <p className="mt-4 text-slate-500">
            Initialize your secure payment profile to start shopping and
            managing funds.
          </p>
          <button
            onClick={activateWallet}
            disabled={activating}
            aria-busy={activating}
            className="mt-8 w-full rounded-2xl bg-blue-600 py-4 text-lg font-bold text-white shadow-xl transition hover:bg-blue-500"
          >
            {activating ? 'Activating…' : 'Activate Now'}
          </button>
          {activationError && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {activationError}
            </p>
          )}
          <div className="mt-6 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-left text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p>
              Ensure your phone number is verified in your{' '}
              <button
                onClick={() => router.push('/dashboard/profile-update')}
                className="font-bold underline"
              >
                profile settings
              </button>{' '}
              before activation.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="si-workspace">
      {/* Header Section */}
      <div className="si-workspace-header">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-blue-400">
                  Financial Hub
                </span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                My Wallet
              </h1>
              <p className="mt-2 text-slate-400">
                Securely manage your balance, top-ups, and payout requests.
              </p>
            </div>

            {/* Main Balance Display */}
            <div className="flex shrink-0 items-center gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Available Balance
                </span>
                <span className="text-4xl font-black text-white">
                  ₦
                  {availableBalance.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="hidden h-12 w-px bg-white/10 sm:block"></div>
              <button
                aria-label="Top up wallet"
                onClick={() => setShowTopUpDialog(true)}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
              >
                <Plus className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="si-workspace-body">
        {/* Quick Actions Row */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            onClick={() => router.push('/dashboard/shop')}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-900/20">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-900 dark:text-white">
                  Shop Now
                </p>
                <p className="text-xs text-slate-500">Spend wallet balance</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300" />
          </button>

          <button
            onClick={() => setShowPayoutRequestDialog(true)}
            disabled={availableBalance <= 0 || !!pendingPayout}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-900/20">
                <Banknote className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-900 dark:text-white">
                  {pendingPayout ? 'Payout Pending' : 'Withdraw'}
                </p>
                <p className="text-xs text-slate-500">Transfer to bank</p>
              </div>
            </div>
            <ArrowUpRight className="h-5 w-5 text-slate-300" />
          </button>

          <button
            aria-label="Top up wallet"
                onClick={() => setShowTopUpDialog(true)}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600 dark:bg-purple-900/20">
                <CreditCard className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-900 dark:text-white">
                  Top Up
                </p>
                <p className="text-xs text-slate-500">Fund your account</p>
              </div>
            </div>
            <Plus className="h-5 w-5 text-slate-300" />
          </button>
        </div>

        {/* Status Alerts Container */}
        <div className="mb-8 space-y-4">
          {!hasBankDetails && (
            <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/30 dark:bg-amber-900/10">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  Bank account details are missing for payouts.
                </p>
              </div>
              <Button
                onClick={() => router.push('/dashboard/profile-update')}
                variant="outline"
                size="sm"
                className="border-amber-200 bg-white text-amber-700"
              >
                Add Bank Details
              </Button>
            </div>
          )}

          {pendingPayout && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6 dark:border-blue-900/30 dark:bg-blue-900/10">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-blue-900 dark:text-blue-100">
                    Reserved Withdrawal
                  </h3>
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-blue-600">
                  {pendingPayout.reference}
                </span>
              </div>
              <p className="mb-4 text-sm">This amount is reserved and cannot be spent while the withdrawal is pending.</p>
              {pendingPayout.status?.toLowerCase() === 'pending' && (
                <Button type="button" variant="outline" disabled={cancellingPayout} onClick={cancelPendingPayout} className="mb-4">
                  {cancellingPayout ? 'Cancelling…' : 'Cancel withdrawal'}
                </Button>
              )}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Amount
                  </p>
                  <p className="text-sm font-bold">
                    ₦{pendingPayout.amount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Date
                  </p>
                  <p className="text-sm font-bold">
                    {new Date(pendingPayout.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Status
                  </p>
                  <p className="flex items-center gap-1 text-sm font-bold text-blue-600">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600"></span>{' '}
                    {pendingPayout.status?.toLowerCase() === 'pending' ? 'Awaiting approval' : 'Processing transfer'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Transactions Section */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 p-6 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <History className="h-5 w-5 text-slate-400" />
              <h2 className="font-bold text-slate-900 dark:text-white">
                Transaction History
              </h2>
            </div>
          </div>

          <p className="px-5 py-3 text-xs text-slate-500 md:hidden">Swipe across to see all transaction details.</p>
          <div role="region" aria-label="Wallet transactions" tabIndex={0} className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-[10px] font-black uppercase tracking-widest text-slate-400 dark:bg-slate-800/50">
                  <th className="px-6 py-4">Transaction</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {mergedTransactions.length > 0 ? (
                  mergedTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`rounded-xl p-2 ${tx.type === 'credit' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-900/20'}`}
                          >
                            {tx.type === 'credit' ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p className="line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
                              {tx.title}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              ID: {tx.reference || tx.id.split('-').pop()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Successful
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-slate-500">
                        {new Date(tx.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td
                        className={`px-6 py-4 text-right text-sm font-black ${tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}
                      >
                        {tx.type === 'credit' ? '+' : '-'}₦
                        {tx.amount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="rounded-full bg-slate-50 p-4 dark:bg-slate-800">
                          <History className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                          No transactions yet
                        </h3>
                        <p className="text-sm text-slate-500">
                          Your wallet activity will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Keep Dialogs as they were */}
      <TopUpDialog
        bankName={customer?.bankName ?? ''}
        accountName={customer?.bankAccountName ?? ''}
        accountNumber={customer?.bankAccountNumber ?? ''}
        isOpen={showTopUpDialog}
        onClose={() => setShowTopUpDialog(false)}
      />
      <PayoutRequestDialog
        isOpen={showPayoutRequestDialog}
        onClose={() => setShowPayoutRequestDialog(false)}
        walletBalance={availableBalance}
        pidUser={pidUser as string}
        onPayoutRequested={() => {
          /* refetch pending logic */
        }}
      />
    </div>
  );
}
