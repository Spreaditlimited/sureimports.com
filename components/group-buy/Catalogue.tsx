import Link from 'next/link';
import {
  ArrowUpRight,
  Lightbulb,
  Package,
  Users,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { money, stageLabels } from '@/lib/group-buy/policy';
import { SuggestProduct, SupportIdea } from './Actions';
import styles from './group-buy.module.css';

export function CampaignGrid({
  items,
  internal = false,
}: {
  items: any[];
  internal?: boolean;
}) {
  const base = internal ? '/dashboard/group-buy/' : '/group-buy/';
  if (!items.length)
    return (
      <div className={styles.empty}>
        <Package />
        <h2>The next group is taking shape.</h2>
        <p>
          We’ll open orders once we have checked the product, supplier and full
          cost to Lagos. Explore the suggestions below or add something you
          would love to buy.
        </p>
      </div>
    );
  return (
    <div className={styles.catalogueGrid}>
      {items.map((c) => {
        if (c.status === 'SOURCING' || c.unitPriceMinor == null)
          return (
            <article className={styles.shopCard} key={c.id}>
              <Link href={base + c.slug} className={styles.shopImage}>
                <img src={c.imageUrl} alt={c.title} loading="lazy" />
                <span className={styles.imageBadge}>
                  {stageLabels[c.status]}
                </span>
              </Link>
              <div className={styles.shopBody}>
                <h3>
                  <Link href={base + c.slug}>{c.title}</Link>
                </h3>
                <p className={styles.cardSummary}>{c.summary}</p>
                <strong className={styles.dealPrice}>
                  Working out best deals
                </strong>
                <p className={styles.inclusive}>
                  Price to Lagos and order dates coming after supplier
                  confirmation.
                </p>
                <div className={styles.interestCount}>
                  <Users size={16} />
                  <strong>{Number(c.supporters || 0)}</strong> interested{' '}
                  <span>
                    · {Number(c.interestedQuantity || 0).toLocaleString()}{' '}
                    potential units
                  </span>
                </div>
                <p className={styles.inclusive}>
                  Proposed supplier MOQ: {c.minimumQuantity.toLocaleString()}{' '}
                  units · reseller lots of 50
                </p>
                <div className={styles.cardFoot}>
                  <span>No payment yet</span>
                  <Button asChild size="sm">
                    <Link href={base + c.slug}>
                      Explore this deal <ArrowUpRight size={14} />
                    </Link>
                  </Button>
                </div>
              </div>
            </article>
          );
        const open = c.status === 'OPEN' && new Date(c.closesAt) > new Date();
        const remaining = Math.max(
          0,
          c.minimumQuantity - Number(c.paidQuantity),
        );
        return (
          <article className={styles.shopCard} key={c.id}>
            <Link href={base + c.slug} className={styles.shopImage}>
              <img src={c.imageUrl} alt={c.title} loading="lazy" />
              <span className={styles.imageBadge}>
                {open ? 'Buy together' : stageLabels[c.status]}
              </span>
            </Link>
            <div className={styles.shopBody}>
              <h3>
                <Link href={base + c.slug}>{c.title}</Link>
              </h3>
              <p className={styles.cardSummary}>{c.summary}</p>
              <strong className={styles.shopPrice}>
                {money(c.unitPriceMinor)}
                <small>/ unit</small>
              </strong>
              <p className={styles.inclusive}>
                Shipping & clearing to Lagos included · 50-unit minimum
              </p>
              <p className={styles.inclusive}>
                Supplier MOQ: {c.minimumQuantity} units
              </p>
              <div className={styles.groupProgress}>
                <div className={styles.meta}>
                  <span>
                    <Users size={13} /> {Number(c.paidQuantity)} /{' '}
                    {c.minimumQuantity} units paid
                  </span>
                  <span>
                    {open
                      ? remaining
                        ? `${remaining} to target`
                        : 'Target reached'
                      : stageLabels[c.status]}
                  </span>
                </div>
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
              </div>
              <div className={styles.cardFoot}>
                <span>
                  {open ? 'Closes ' : 'Closed '}
                  {new Date(c.closesAt).toLocaleDateString('en-GB', {
                    timeZone: 'Africa/Lagos',
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
                <Button asChild size="sm">
                  <Link href={base + c.slug}>
                    {open ? 'View & join' : 'View group'}
                    <ArrowUpRight size={14} />
                  </Link>
                </Button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function IdeaGrid({
  items,
  internal = false,
  signedIn = false,
}: {
  items: any[];
  internal?: boolean;
  signedIn?: boolean;
}) {
  if (!items.length)
    return (
      <div className={styles.empty}>
        <Lightbulb />
        <h2>Found something worth buying together?</h2>
        <p>
          Add a product to the board. Sure Imports reviews suggestions and
          checks promising products before opening a paid campaign.
        </p>
      </div>
    );
  return (
    <div className={styles.catalogueGrid}>
      {items.map((s) => {
        const [description, reason] = s.description.split(
          '\n\nWhy we’re considering it\n',
        );
        const boardPath = '/dashboard/group-buy?tab=board#idea-' + s.id;
        return (
          <article key={s.id} id={'idea-' + s.id} className={styles.shopCard}>
            <div className={styles.ideaImage}>
              {s.imageUrl ? (
                <img src={s.imageUrl} alt={s.title} loading="lazy" />
              ) : (
                <div className={styles.ideaPlaceholder}>
                  <Package size={48} strokeWidth={1.2} />
                  <span>Community find</span>
                </div>
              )}
              {s.status !== 'VISIBLE' && (
                <span className={styles.imageBadge}>
                  {s.status === 'PENDING'
                    ? 'In review'
                    : 'Selected by Sure Imports'}
                </span>
              )}
            </div>
            <div className={styles.shopBody}>
              <h3>{s.title}</h3>
              <p className={styles.ideaDescription}>{description}</p>
              {reason && (
                <details className={styles.rationale}>
                  <summary>
                    Why this pick
                    <ChevronDown size={14} />
                  </summary>
                  <p>{reason}</p>
                </details>
              )}
              <div className={styles.interestCount}>
                <Users size={16} />
                <strong>{Number(s.supporters)}</strong> interested{' '}
                <span>· {Number(s.interestedQuantity)} potential units</span>
              </div>
              {s.campaignSlug ? (
                <Button asChild variant="outline">
                  <Link
                    href={
                      (internal ? '/dashboard/group-buy/' : '/group-buy/') +
                      s.campaignSlug
                    }
                  >
                    View the Group Buy
                    <ArrowUpRight size={15} />
                  </Link>
                </Button>
              ) : s.status === 'VISIBLE' ? (
                internal ? (
                  <SupportIdea
                    id={s.id}
                    value={Number(s.myQuantity)}
                    signedIn={signedIn}
                  />
                ) : (
                  <Button asChild variant="outline">
                    <Link
                      href={
                        signedIn
                          ? boardPath
                          : '/auth/login?next=' + encodeURIComponent(boardPath)
                      }
                    >
                      I’m interested
                      <ArrowUpRight size={15} />
                    </Link>
                  </Button>
                )
              ) : (
                <p className={styles.inclusive}>
                  We’ll let you know when your suggestion has been reviewed.
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function IdeasHeading({
  internal = false,
  signedIn = false,
}: {
  internal?: boolean;
  signedIn?: boolean;
}) {
  return (
    <div className={styles.toolbar}>
      <div>
        <span className={styles.sectionLabel}>THE COMMUNITY’S NEXT FINDS</span>
        <h2>What should we buy next?</h2>
        <p>
          Tell us what you would stock. We’ll check supplier MOQ and the full
          cost before opening orders.
        </p>
      </div>
      {internal ? (
        <SuggestProduct signedIn={signedIn} />
      ) : (
        <Button asChild variant="outline">
          <Link
            href={
              signedIn
                ? '/dashboard/group-buy?tab=board'
                : '/auth/login?next=' +
                  encodeURIComponent('/dashboard/group-buy?tab=board')
            }
          >
            Suggest a product
            <Lightbulb size={16} />
          </Link>
        </Button>
      )}
    </div>
  );
}
