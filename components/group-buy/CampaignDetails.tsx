import Link from 'next/link';
import { ShieldCheck, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stageLabels, money } from '@/lib/group-buy/policy';
import { JoinCampaign, ShareGroup, SupportIdea } from './Actions';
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
  if (c.status === 'SOURCING' || c.unitPriceMinor == null)
    return <PreparingCampaign campaign={c} signedIn={signedIn} />;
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

function PreparingCampaign({
  campaign: c,
  signedIn,
}: {
  campaign: any;
  signedIn: boolean;
}) {
  const next = '/dashboard/group-buy/' + c.slug;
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
          <div className={styles.preparingBox}>
            <strong className={styles.dealPrice}>Working out best deals</strong>
            <p>
              We’re confirming the manufacturer’s branded stock, packaging and
              the complete unit cost to Lagos. Register the quantity you would
              stock; there is nothing to pay at this stage.
            </p>
            <dl className={styles.dealFacts}>
              <div>
                <dt>Proposed supplier MOQ</dt>
                <dd>{Number(c.minimumQuantity).toLocaleString()} units</dd>
              </div>
              <div>
                <dt>Your reseller lot</dt>
                <dd>50 units, then multiples of 50</dd>
              </div>
            </dl>
            <div className={styles.interestCount}>
              <Users size={16} />
              <strong>{Number(c.supporters || 0)}</strong> interested{' '}
              <span>
                · {Number(c.interestedQuantity || 0).toLocaleString()} potential
                units
              </span>
            </div>
            {c.status === 'SOURCING' &&
              (signedIn ? (
                <SupportIdea
                  id={c.suggestionId}
                  value={Number(c.myInterest || 0)}
                  signedIn
                  invite={{ title: c.title, path: '/group-buy/' + c.slug }}
                />
              ) : (
                <div className={styles.actions}>
                  <Button asChild>
                    <Link href={'/auth/login?next=' + encodeURIComponent(next)}>
                      Sign in to register interest
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link
                      href={'/auth/signup?next=' + encodeURIComponent(next)}
                    >
                      Create an account
                    </Link>
                  </Button>
                  <ShareGroup title={c.title} path={'/group-buy/' + c.slug} />
                </div>
              ))}
            <small>
              Interest is not an order, a stock reservation or a commitment to
              pay. Final price, available options and delivery dates will be
              confirmed before orders open.
            </small>
          </div>
        </section>
      </div>
      <div className={styles.details}>
        <section>
          <h2>Why stock this product?</h2>
          <p>{c.description}</p>
          <h2 className="mt-7">Product details</h2>
          <p>{c.specifications}</p>
        </section>
        <section>
          <h2>What happens next?</h2>
          <p>
            Sure Imports will confirm the supplier quote, carton quantities,
            available options and shipping costs. We will then publish one unit
            price covering the product, international shipping and clearing to
            our Lagos office. You can decide whether to place an order when
            those details are ready.
          </p>
          <div className={styles.note}>
            <MapPin size={20} />
            <span>
              All shipments arrive at Sure Imports’ Lagos office. Pick up there,
              or pay separately for onward delivery.
            </span>
          </div>
          <div className={styles.note}>
            <ShieldCheck size={20} />
            <span>
              The product, available options and proposed supplier MOQ will be
              reconfirmed in the fresh quote. No payment is being collected.
            </span>
          </div>
        </section>
      </div>
    </>
  );
}
