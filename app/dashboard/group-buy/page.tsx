import WorkspaceEmpty from '@/components/group-buy/WorkspaceEmpty';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Users,
  ShoppingBag,
  Lightbulb,
  ArrowUpRight,
  PackageCheck,
} from 'lucide-react';
import { currentUser } from '@/lib/auth/current-user';
import { campaigns, board, publicCampaign } from '@/lib/group-buy/store';
import {
  CampaignGrid,
  IdeaGrid,
  IdeasHeading,
} from '@/components/group-buy/Catalogue';
import Purchases from '@/components/group-buy/Purchases';
import { PaymentReturn } from '@/components/group-buy/Actions';
import styles from '@/components/group-buy/group-buy.module.css';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Group Buy',
  robots: { index: false, follow: false },
};
export default async function GroupBuyWorkspace({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; reference?: string; preview?: string }>;
}) {
  const { tab: selected, reference, preview } = await searchParams;
  const tab =
    reference || selected === 'purchases'
      ? 'purchases'
      : selected === 'board'
        ? 'board'
        : 'explore';
  const user = await currentUser();
  if (!user)
    redirect(
      '/auth/login?next=' +
        encodeURIComponent(
          '/dashboard/group-buy' + (tab === 'explore' ? '' : '?tab=' + tab),
        ),
    );
  let list: any[] = [],
    ideas: any[] = [],
    ready = true;
  try {
    if (tab !== 'purchases') {
      const results = await Promise.all([campaigns(), board(user.pidUser)]);
      list = results[0].map(publicCampaign);
      ideas = results[1];
    }
  } catch {
    ready = false;
  }
  if (process.env.NODE_ENV === 'development' && preview === 'empty') {
    list = [];
    ideas = [];
  }
  const open = list.filter(
    (c) => c.status === 'OPEN' && new Date(c.closesAt) > new Date(),
  );
  const underway = list.filter(
    (c) =>
      ['LOCKED', 'PURCHASING', 'CHINA_RECEIVED', 'SHIPPED', 'ARRIVED'].includes(
        c.status,
      ) ||
      (c.status === 'OPEN' && new Date(c.closesAt) <= new Date()),
  );
  const sourcing = list.filter((c) => c.status === 'SOURCING');
  const unlinkedIdeas = ideas.filter((idea) => !idea.campaignSlug);
  const fullyEmpty =
    ready &&
    tab === 'explore' &&
    !open.length &&
    !sourcing.length &&
    !underway.length &&
    !ideas.length;
  return (
    <main className={styles.workspace}>
      <header
        className={`${styles.workspaceHero} ${fullyEmpty ? styles.workspaceHeroCompact : ''}`}
      >
        <div>
          <span className={styles.eyebrow}>
            <Users size={15} /> BUY BETTER, TOGETHER
          </span>
          <h1>Group Buy</h1>
          <p>
            Find products to stock, suggest your next bulk buy, or follow your
            purchases. Minimum 50 units per reseller.
          </p>
        </div>
        <Link href="/group-buy">
          View public shop
          <ArrowUpRight size={15} />
        </Link>
      </header>
      <nav className={styles.workspaceTabs} aria-label="My Group Buy">
        <Link
          href="/dashboard/group-buy"
          aria-current={tab === 'explore' ? 'page' : undefined}
        >
          <ShoppingBag size={17} />
          Explore groups
        </Link>
        <Link
          href="/dashboard/group-buy?tab=board"
          aria-current={tab === 'board' ? 'page' : undefined}
        >
          <Lightbulb size={17} />
          Product ideas
        </Link>
        <Link
          href="/dashboard/group-buy?tab=purchases"
          aria-current={tab === 'purchases' ? 'page' : undefined}
        >
          <PackageCheck size={17} />
          My purchases
        </Link>
      </nav>
      <PaymentReturn reference={reference} />
      {tab === 'purchases' ? (
        <Purchases pidUser={user.pidUser} />
      ) : !ready ? (
        <div className={styles.empty}>
          <PackageCheck />
          <h2>We couldn’t load Group Buy</h2>
          <p>
            Please refresh in a moment. Your saved purchases remain in your
            account.
          </p>
        </div>
      ) : fullyEmpty ? (
        <WorkspaceEmpty />
      ) : tab === 'board' ? (
        <>
          <IdeasHeading internal signedIn />
          <IdeaGrid items={ideas} internal signedIn />
          <p className={styles.sectionFootnote}>
            Only reviewed suggestions appear publicly. Your own suggestions
            remain visible here while awaiting review. Interest does not commit
            you to paying.
          </p>
        </>
      ) : (
        <>
          {(open.length > 0 || !sourcing.length) && (
            <>
              <div className={styles.toolbar}>
                <div>
                  <h2>Open Group Buys</h2>
                  <p>
                    Choose your quantity. The price includes shipping and
                    clearing to our Lagos office.
                  </p>
                </div>
              </div>
              <CampaignGrid items={open} internal />
            </>
          )}
          {sourcing.length > 0 && (
            <section className={styles.marketSection}>
              <div className={styles.toolbar}>
                <div>
                  <h2>Deals taking shape</h2>
                  <p>
                    Tell us what you would stock. We’re confirming the best deal
                    and full price to Lagos before taking payments.
                  </p>
                </div>
              </div>
              <CampaignGrid items={sourcing} internal />
            </section>
          )}
          <section className={styles.marketSection}>
            <IdeasHeading internal signedIn />
            <IdeaGrid items={unlinkedIdeas.slice(0, 4)} internal signedIn />
            {unlinkedIdeas.length > 4 && (
              <Link
                href="/dashboard/group-buy?tab=board"
                className={styles.moreLink}
              >
                See all product ideas
                <ArrowUpRight size={15} />
              </Link>
            )}
          </section>
          {underway.length > 0 && (
            <section className={styles.marketSection}>
              <div className={styles.toolbar}>
                <div>
                  <h2>Groups underway</h2>
                  <p>
                    Ordering has closed. Follow your own items in My purchases.
                  </p>
                </div>
              </div>
              <CampaignGrid items={underway} internal />
            </section>
          )}
        </>
      )}
      <p className={styles.sectionFootnote}>
        All Group Buys arrive at Sure Imports’ Lagos office. Onward delivery is
        paid separately.
      </p>
    </main>
  );
}
