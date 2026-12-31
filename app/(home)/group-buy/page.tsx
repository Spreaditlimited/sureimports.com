import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  PackageCheck,
  ShieldCheck,
  Users,
  MapPin,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { currentUser } from '@/lib/auth/current-user';
import {
  campaigns,
  board,
  settings,
  publicCampaign,
} from '@/lib/group-buy/store';
import { money } from '@/lib/group-buy/policy';
import {
  CampaignGrid,
  IdeaGrid,
  IdeasHeading,
} from '@/components/group-buy/Catalogue';
import styles from '@/components/group-buy/group-buy.module.css';
import {
  groupBuyMetadata,
  groupBuySchema,
  schemaJson,
} from '@/lib/group-buy/seo';
export const dynamic = 'force-dynamic';
export const metadata = groupBuyMetadata;
export default async function GroupBuyPage() {
  const user = await currentUser();
  let list: any[] = [],
    ideas: any[] = [],
    available = true,
    enabled = false;
  try {
    const results = await Promise.all([campaigns(), board(null), settings()]);
    list = results[0].map(publicCampaign);
    ideas = results[1].filter((idea: any) => !idea.campaignSlug);
    enabled = !!results[2]?.enabled;
  } catch {
    available = false;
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
  const featured = open[0] || sourcing[0];
  return (
    <>
      <Navbar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: schemaJson(
            groupBuySchema([...open, ...sourcing, ...underway]),
          ),
        }}
      />
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.marketHero}>
            <div className={styles.heroCopy}>
              <span className={styles.eyebrow}>
                <Users size={16} /> SURE IMPORTS GROUP BUY
              </span>
              <h1>
                Group Buy.
                <br />
                China to Nigeria.
              </h1>
              <p>
                Join other Nigerian resellers to buy from China and meet a
                supplier’s MOQ. Order in lots of 50, with one inclusive unit
                price for products, shipping and clearing to Lagos.
              </p>
              <div className={styles.heroActions}>
                <Button asChild>
                  <a
                    href={
                      open.length || !sourcing.length ? '#ongoing' : '#deals'
                    }
                  >
                    Explore Group Buys
                    <ArrowRight size={17} />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <Link
                    href={
                      user
                        ? '/dashboard/group-buy'
                        : '/auth/signup?next=' +
                          encodeURIComponent('/dashboard/group-buy')
                    }
                  >
                    {user ? 'My Group Buy dashboard' : 'Create a free account'}
                  </Link>
                </Button>
              </div>
              <span className={styles.heroFine}>
                Browse freely. Sign in or create an account to join or suggest a
                product.
              </span>
            </div>
            {featured ? (
              <Link
                className={styles.heroProduct}
                href={'/group-buy/' + featured.slug}
              >
                <div className={styles.featuredTop}>
                  <span>
                    {featured.status === 'SOURCING'
                      ? 'WORKING OUT BEST DEALS'
                      : 'OPEN FOR GROUP BUY'}
                  </span>
                  <ArrowUpRight size={20} />
                </div>
                <img
                  src={featured.imageUrl}
                  alt={featured.title}
                  fetchPriority="high"
                />
                <div className={styles.featuredBottom}>
                  <div>
                    <h2>{featured.title}</h2>
                    <span>
                      {featured.status === 'SOURCING'
                        ? 'Register interest · no payment yet'
                        : 'Shipping & clearing to Lagos included'}
                    </span>
                  </div>
                  <strong>
                    {featured.status === 'SOURCING' ? (
                      'First look'
                    ) : (
                      <>
                        {money(featured.unitPriceMinor)}
                        <small>/ unit</small>
                      </>
                    )}
                  </strong>
                </div>
              </Link>
            ) : (
              <div className={styles.heroInvitation}>
                <Users size={52} strokeWidth={1.2} />
                <h2>Your next great find starts here.</h2>
                <p>
                  See what others want to buy. Add your idea. Help shape the
                  next Group Buy.
                </p>
                <Link href="#ideas">
                  Explore suggested products
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            )}
          </header>
          <div className={styles.trustStrip}>
            <span>
              <ShieldCheck />
              Supplier checked by Sure Imports
            </span>
            <span>
              <PackageCheck />
              One price through arrival in Lagos
            </span>
            <span>
              <MapPin />
              Pickup or separately paid delivery
            </span>
          </div>
          <nav className={styles.browseNav} aria-label="Browse Group Buy">
            {(open.length > 0 || !sourcing.length) && (
              <a href="#ongoing">
                Open Group Buys <span>{open.length}</span>
              </a>
            )}
            {sourcing.length > 0 && (
              <a href="#deals">
                Deals taking shape <span>{sourcing.length}</span>
              </a>
            )}
            <a href="#ideas">
              Suggested products <span>{ideas.length}</span>
            </a>
            {underway.length > 0 && (
              <a href="#underway">
                Groups on their way <span>{underway.length}</span>
              </a>
            )}
            <Link href="/dashboard/group-buy?tab=purchases">
              My purchases
              <ArrowUpRight size={14} />
            </Link>
          </nav>
          {!available ? (
            <div className={styles.empty}>
              <PackageCheck />
              <h2>Group Buy is getting ready</h2>
              <p>
                We couldn’t load the latest products. Please check back shortly.
              </p>
            </div>
          ) : (
            <>
              {(open.length > 0 || !sourcing.length) && (
                <section id="ongoing" className={styles.marketSection}>
                  <div className={styles.toolbar}>
                    <div>
                      <span className={styles.sectionLabel}>
                        PICK YOUR QUANTITY. JOIN THE GROUP.
                      </span>
                      <h2>Open Group Buys</h2>
                      <p>
                        Every product has a paid target and a closing date. Your
                        payment helps the group get there.
                      </p>
                    </div>
                    <span className={styles.sectionTag}>
                      <Users size={15} />
                      For resellers · 50-unit lots
                    </span>
                  </div>
                  {!enabled && (
                    <div className={styles.note}>
                      You can browse products now. Payments are paused until
                      Sure Imports opens purchases.
                    </div>
                  )}
                  <CampaignGrid items={open} />
                </section>
              )}
              {sourcing.length > 0 && (
                <section id="deals" className={styles.marketSection}>
                  <div className={styles.toolbar}>
                    <div>
                      <span className={styles.sectionLabel}>
                        SOMETHING WORTH STOCKING
                      </span>
                      <h2>Deals taking shape</h2>
                      <p>
                        Explore the products, register your interest and help
                        shape the batch. We’ll confirm the full Lagos price
                        before orders open.
                      </p>
                    </div>
                    <span className={styles.sectionTag}>
                      For resellers · 50-unit lots
                    </span>
                  </div>
                  <CampaignGrid items={sourcing} />
                </section>
              )}
              <section id="ideas" className={styles.marketSection}>
                <IdeasHeading signedIn={!!user} />
                <IdeaGrid items={ideas} signedIn={!!user} />
                <p className={styles.sectionFootnote}>
                  Suggestions show interest, not orders. No payment is collected
                  until Sure Imports publishes a fully costed campaign.
                </p>
              </section>
              {underway.length > 0 && (
                <section id="underway" className={styles.marketSection}>
                  <div className={styles.toolbar}>
                    <div>
                      <span className={styles.sectionLabel}>
                        FOLLOW THE JOURNEY
                      </span>
                      <h2>Groups already underway</h2>
                      <p>
                        Orders are closed for these groups. Participants can
                        follow their purchases in their dashboard.
                      </p>
                    </div>
                  </div>
                  <CampaignGrid items={underway} />
                </section>
              )}
            </>
          )}
          <section className={styles.howItWorks}>
            <div>
              <span className={styles.sectionLabel}>
                A SHARED BUY. A CLEAR PLAN.
              </span>
              <h2>
                You choose the product.
                <br />
                We handle the importing.
              </h2>
              <Link href="/dashboard/group-buy">
                Open your Group Buy dashboard
                <ArrowRight size={16} />
              </Link>
            </div>
            <ol>
              <li>
                <span>01</span>
                <div>
                  <h3>Find your group</h3>
                  <p>
                    Browse the product, exact options, target and arrival
                    window. Choose 50 units or a multiple of 50.
                  </p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <h3>One payment to Lagos</h3>
                  <p>
                    The campaign price includes goods, international shipping
                    and clearing. If the paid target is missed, a full refund
                    becomes available.
                  </p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <h3>Collect when it arrives</h3>
                  <p>
                    Follow progress in your account. Pick up at our Lagos
                    office, or pay separately for onward delivery.
                  </p>
                </div>
              </li>
            </ol>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
