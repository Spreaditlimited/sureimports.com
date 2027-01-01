'use client';
import { shippingOptionLabel } from '@/lib/shippingPresentation';
import {
  isShippingPlanAllowed,
  shippingEligibilityMessage,
} from '@/lib/procurement/shippingEligibility';
import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Details = {
  shippingPlan: string;
  destinationCountryName?: string | null;
  shippingPlans: Array<{ pidShippingPlan: string; shippingPlanName: string }>;
  orderName: string;
  shippingAddress: string;
  usesDefaultPickup?: boolean;
  orderCategory: string;
  updatedAt: string;
  status: string;
  mergedIntoOrderId: string | null;
};
export default function DeliveryDetails({
  pidOrder,
  onReady,
  onStatus,
}: {
  pidOrder: string;
  onReady: (ready: boolean) => void;
  onStatus?: (status: string) => void;
}) {
  const [details, setDetails] = useState<Details | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void fetch(
      `/api/procurement/delivery?pidOrder=${encodeURIComponent(pidOrder)}`,
    )
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message);
        return data;
      })
      .then((data) => {
        if (!cancelled) {
          onStatus?.(data.status);
          setDetails({ ...data, shippingAddress: data.shippingAddress || '' });
          onReady(
            Boolean(data.shippingAddress?.trim()) ||
              !['saved', 'pay-for-shipping'].includes(data.status),
          );
        }
      })
      .catch((e) => {
        if (!cancelled)
          setMessage(e.message || 'Unable to load delivery details.');
      });
    return () => {
      cancelled = true;
    };
  }, [pidOrder, onReady, onStatus]);
  async function save() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/procurement/delivery', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...details, pidOrder }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save.');
    } finally {
      setBusy(false);
    }
  }
  if (!details)
    return <p role="status">{message || 'Loading delivery details…'}</p>;
  const editable = details.status === 'saved' && !details.mergedIntoOrderId;
  const addressEditable =
    ['saved', 'pay-for-shipping'].includes(details.status) &&
    !details.mergedIntoOrderId;
  const needsShippingAddress =
    details.status === 'pay-for-shipping' && !details.shippingAddress.trim();
  return (
    <section
      id="order-details"
      className="scroll-mt-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
    >
      <h1 className="text-xl font-bold">
        {details.usesDefaultPickup
          ? 'Pickup at our Lagos office'
          : needsShippingAddress
            ? 'Add your delivery address to pay the shipping balance'
            : details.shippingAddress
              ? 'Order and delivery details'
              : 'Your order is saved. Where should we deliver it?'}
      </h1>
      <p className="text-sm text-slate-500">
        {details.usesDefaultPickup
          ? 'No delivery address was supplied, so your order defaults to pickup at the Sure Imports Lagos office. You can pay now or enter another address before payment. Local forwarding may cost extra.'
          : details.status === 'pay-for-shipping'
            ? 'Confirm the exact delivery address before paying the outstanding shipping balance. Your paid product details and shipping rate stay locked.'
            : 'Edit the order name, delivery address, goods category and compatible shipping plan before payment.'}
      </p>
      <label className="block">
        Order name
        <Input
          className="mt-2"
          disabled={!editable}
          maxLength={150}
          value={details.orderName || ''}
          onChange={(e) =>
            setDetails({ ...details, orderName: e.target.value })
          }
        />
      </label>
      <label className="block">
        Exact delivery address
        <Textarea
          className="mt-2"
          disabled={!addressEditable}
          maxLength={190}
          placeholder="Recipient, street address, city, state/region, postal code and country"
          value={details.shippingAddress}
          onChange={(e) =>
            setDetails({
              ...details,
              shippingAddress: e.target.value,
              usesDefaultPickup: false,
            })
          }
        />
      </label>
      <label className="block">
        What type of goods are in this order?
        <span className="relative mt-2 block">
          <select
            className="block w-full appearance-none rounded-xl border bg-transparent py-3 pl-3 pr-12"
            disabled={!editable}
            value={details.orderCategory || 'Other Goods'}
            onChange={(e) =>
              setDetails({
                ...details,
                orderCategory: e.target.value,
                shippingPlan: isShippingPlanAllowed(
                  e.target.value,
                  details.shippingPlans.find(
                    (p) => p.pidShippingPlan === details.shippingPlan,
                  )?.shippingPlanName,
                )
                  ? details.shippingPlan
                  : '',
              })
            }
          >
            {[
              'Other Goods',
              'Goods with Battery',
              'Raw Batteries',
              'Liquids, Gases, Powder',
            ].map((v) => (
              <option key={v} value={v}>
                {v === 'Other Goods' ? 'Non Battery/liquid' : v}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            size={18}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          />
        </span>
      </label>
      {editable && (
        <label className="block">
          Shipping plan
          <span className="relative mt-2 block">
            <select
              className="block w-full appearance-none rounded-xl border bg-transparent py-3 pl-3 pr-12"
              value={details.shippingPlan || ''}
              onChange={(e) =>
                setDetails({ ...details, shippingPlan: e.target.value })
              }
            >
              <option value="">Select a compatible shipping plan</option>
              {details.shippingPlans
                .filter((p) =>
                  isShippingPlanAllowed(
                    details.orderCategory,
                    p.shippingPlanName,
                  ),
                )
                .map((p) => (
                  <option key={p.pidShippingPlan} value={p.pidShippingPlan}>
                    {shippingOptionLabel(
                      p.shippingPlanName,
                      details.destinationCountryName,
                    )}
                  </option>
                ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              size={18}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </span>
          {!details.shippingPlan && (
            <span className="mt-2 block text-sm text-amber-700">
              {shippingEligibilityMessage}
            </span>
          )}
        </label>
      )}
      {addressEditable && (
        <Button
          disabled={busy || (editable && !details.shippingPlan)}
          onClick={() => void save()}
        >
          {busy
            ? 'Saving…'
            : editable
              ? 'Save order changes'
              : 'Save delivery address'}
        </Button>
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  );
}
