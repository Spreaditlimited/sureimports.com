import Link from 'next/link';
import { PackageCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { myPurchases, jsonSafe } from '@/lib/group-buy/store';
import { stageLabels, money, campaignStages } from '@/lib/group-buy/policy';
import { localSimulationAllowed } from '@/lib/group-buy/payments';
import { PurchaseActions } from '@/components/group-buy/Actions';
import styles from '@/components/group-buy/group-buy.module.css';
export default async function Purchases({ pidUser }: { pidUser: string }) {
  let rows: any[] = [],
    ready = true;
  try {
    rows = jsonSafe(await myPurchases(pidUser));
  } catch {
    ready = false;
  }
  return (
    <section aria-label="My Group Buy purchases">
      {!rows.length ? (
        <div className={styles.empty}>
          <PackageCheck />
          <h2>
            {ready
              ? 'Good things happen together.'
              : 'Group Buy is getting ready.'}
          </h2>
          <p>
            {ready
              ? 'Join a campaign to see your purchase and its progress here. You can also help us choose the next product on the ideas board.'
              : 'Please check back shortly.'}
          </p>
          <Button asChild>
            <Link href="/dashboard/group-buy">Find a Group Buy</Link>
          </Button>
        </div>
      ) : (
        <div className={styles.orders}>
          {rows.map((p) => (
            <article key={p.id} className={styles.order}>
              <img src={p.imageUrl} alt="" />
              <div>
                <span className={styles.badge}>
                  {p.status === 'REFUND_AVAILABLE'
                    ? p.refundStatus === 'requested'
                      ? 'Refund requested'
                      : ['refunded', 'wallet-transferred'].includes(
                            p.refundStatus,
                          )
                        ? 'Refund settled'
                        : 'Refund available'
                    : p.status === 'RESERVED'
                      ? new Date(p.expiresAt) <= new Date()
                        ? 'Reservation expired'
                        : 'Awaiting payment'
                      : p.status === 'READY'
                        ? 'Ready in Lagos'
                        : p.status === 'COLLECTED'
                          ? 'Collected'
                          : p.status === 'DELIVERED'
                            ? 'Delivered'
                            : p.status === 'CANCELLED'
                              ? 'Cancelled'
                              : stageLabels[p.campaignStatus]}
                </span>
                <h2 className="mt-3">
                  <Link href={'/dashboard/group-buy/' + p.slug}>{p.title}</Link>
                </h2>
                <p>
                  {p.quantity} × {p.variant}
                  <br />
                  <span className="break-all text-xs">{p.reference}</span>
                </p>
                {p.paidAt && !p.refundId && p.campaignStatus === 'OPEN' && (
                  <p>
                    {Number(p.paidQuantity)} of {p.minimumQuantity} units paid ·
                    closes{' '}
                    {new Date(p.closesAt).toLocaleDateString('en-GB', {
                      timeZone: 'Africa/Lagos',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                )}
                {p.paidAt && !p.refundId && (
                  <div className={styles.timeline}>
                    {['OPEN', ...campaignStages.slice(0, -1)].map((stage) => (
                      <span
                        key={stage}
                        data-current={stage === p.campaignStatus}
                      >
                        {stageLabels[stage]}
                      </span>
                    ))}
                  </div>
                )}
                {p.status === 'READY' && (
                  <p>
                    Your products are ready at our Lagos office. Collect them,
                    or{' '}
                    <Link
                      className="text-primary underline"
                      href="/contact-us#contact-options"
                    >
                      request onward delivery
                    </Link>
                    , quoted and paid separately. Include your purchase
                    reference.
                  </p>
                )}
                <PurchaseActions
                  purchase={p}
                  simulation={localSimulationAllowed()}
                />
              </div>
              <div className={styles.price}>{money(p.amountMinor)}</div>
            </article>
          ))}
        </div>
      )}
      <p className="text-sm leading-6 text-muted-foreground">
        Your Group Buy price includes shipping and clearing to our Lagos office.
        Onward delivery is separate. Refunds remain visible under{' '}
        <Link href="/dashboard/refunds" className="text-primary underline">
          Refunds
        </Link>
        .
      </p>
    </section>
  );
}
