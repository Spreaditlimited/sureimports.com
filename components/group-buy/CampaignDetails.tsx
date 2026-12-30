import Link from 'next/link';
import { ShieldCheck, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stageLabels, money } from '@/lib/group-buy/policy';
import { JoinCampaign, ShareGroup } from './Actions';
import styles from './group-buy.module.css';
export default function CampaignDetails({
  campaign: c,
  internal = false,
  signedIn = false,
  enabled = false,
}: {
  campaign: any;
  internal?: boolean;
  signedIn?: boolean;
  enabled?: boolean;
}) {
  const internalPath = '/dashboard/group-buy/' + c.slug;
  return (
    <>
      <div className={styles.detail}>
        <div className={styles.productImage}>
          <img src={c.imageUrl} alt={c.title} />
        </div>
        <section>
          <span className={styles.badge}>
            <Users size={14} />
            {stageLabels[c.status]}
          </span>
          <h1>{c.title}</h1>
          <p>{c.summary}</p>
          <div className="mt-5">
            <strong className={styles.price}>
              {money(c.unitPriceMinor)}
              <small>per unit · to Lagos</small>
            </strong>
          </div>
          <div className="mt-5 space-y-3">
            <div className={styles.progress}>
              <i
                style={{
                  width:
                    Math.min(
                      100,
                      (100 * Number(c.paidQuantity)) / c.minimumQuantity,
                    ) + '%',
                }}
              />
            </div>
            <div className={styles.meta}>
              <span>
                {c.paidQuantity} units paid · Supplier MOQ {c.minimumQuantity}
              </span>
              <span>{c.participants} participants</span>
            </div>
            <p className="text-sm">
              Closes{' '}
              {new Date(c.closesAt).toLocaleString('en-GB', {
                timeZone: 'Africa/Lagos',
                dateStyle: 'medium',
                timeStyle: 'short',
              })}{' '}
              WAT
              {c.maximumParticipants
                ? ` · Up to ${c.maximumParticipants} people`
                : ''}
            </p>
          </div>
          {internal ? (
            <JoinCampaign campaign={c} signedIn enabled={enabled} />
          ) : (
            <div className={styles.buybox}>
              <p>
                Choose your quantity and join this Group Buy in your account.
              </p>
              <div className={styles.actions}>
                <Button asChild>
                  <Link
                    href={
                      signedIn
                        ? internalPath
                        : '/auth/login?next=' + encodeURIComponent(internalPath)
                    }
                  >
                    {signedIn ? 'Join this Group Buy' : 'Sign in to join'}
                  </Link>
                </Button>
                {!signedIn && (
                  <Button asChild variant="outline">
                    <Link
                      href={
                        '/auth/signup?next=' + encodeURIComponent(internalPath)
                      }
                    >
                      Create an account
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
          <div className="mt-4">
            <ShareGroup title={c.title} path={'/group-buy/' + c.slug} />
          </div>
        </section>
      </div>
      <div className={styles.details}>
        <section>
          <h2>What we’re buying together</h2>
          <p>{c.description}</p>
          <h2 className="mt-7">The details that matter</h2>
          <p>{c.specifications}</p>
        </section>
        <section>
          <h2>From China to your hands</h2>
          <p>
            {c.shippingMethod === 'SEA' ? 'Sea' : 'Air'} shipping · Estimated
            arrival at our Lagos office:{' '}
            {new Date(c.arrivalFrom).toLocaleDateString('en-GB', {
              timeZone: 'Africa/Lagos',
              day: 'numeric',
              month: 'short',
            })}
            –
            {new Date(c.arrivalTo).toLocaleDateString('en-GB', {
              timeZone: 'Africa/Lagos',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
            . This is an estimate, not a guaranteed arrival date.
          </p>
          <div className={styles.note}>
            <MapPin size={20} />
            <span>
              Collect from Sure Imports’ Lagos office. If you prefer onward
              delivery, we’ll quote it separately after arrival.
            </span>
          </div>
          <div className={styles.note}>
            <ShieldCheck size={20} />
            <span>
              Pay one inclusive price for the group purchase. No additional
              international shipping or clearing balance. If the paid target is
              missed, a full refund becomes available. You can cancel before
              closing; after that, purchasing is locked.
            </span>
          </div>
        </section>
      </div>
    </>
  );
}
