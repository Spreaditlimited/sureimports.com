import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Link2, CalendarDays } from 'lucide-react';
import SupportWhatsApp from '@/components/support/SupportWhatsApp';
import styles from './LinksPage.module.css';

const canonical = 'https://www.sureimports.com/links';

export const metadata: Metadata = {
  title: 'Explore Sure Imports',
  description:
    'Find your way to Sure Imports: buy from Chinese websites, shop gadgets and cars, source products, or arrange shipping.',
  alternates: { canonical },
  openGraph: {
    title: 'Explore Sure Imports',
    description: 'The quickest way to find the Sure Imports service you need.',
    url: canonical,
  },
  robots: { index: false, follow: true },
};

const destinations = [
  {
    href: '/shop',
    title: 'Shop gadgets',
    detail: 'Phones, laptops and more · Nigeria delivery',
  },
  {
    href: '/cars',
    title: 'Explore cars & EVs',
    detail: 'Browse vehicles available to import',
  },
  {
    href: '/source-products-from-china',
    title: 'Source a product',
    detail: 'Get help finding and buying from China',
  },
  {
    href: '/ship-with-us',
    title: 'Ship from China',
    detail: 'Arrange delivery for goods you have bought',
  },
];

const moreLinks = [
  { href: '/supplier-intelligence', title: 'Reports & catalogues' },
  { href: '/shipping-rate', title: 'Shipping rates' },
  { href: '/track', title: 'Track shipment' },
  { href: '/blog', title: 'Import guides' },
];

export default function LinksPage() {
  return (
    <main className={styles.page} data-si-links-page>
      <header className={styles.topbar}>
        <Link href="/" className={styles.brand} aria-label="Sure Imports home">
          <Image
            src="/email/sureimports-logo-light.png"
            alt="Sure Imports"
            width={440}
            height={70}
            priority
          />
        </Link>
      </header>

      <div className={styles.shell}>
        <header className={styles.intro}>
          <span className={styles.iconTile} aria-hidden="true">
            <Link2 size={29} strokeWidth={1.9} />
          </span>
          <p className={styles.kicker}>SURE IMPORTS LINKS</p>
          <h1>Explore Sure Imports</h1>
          <p>Go straight to the shop, service or guide you need.</p>
        </header>

        <nav className={styles.mainNav} aria-label="Shop and services">
          <div className={styles.directory}>
            <Link
              href="/register?utm_source=sureimports_links&utm_medium=owned&utm_campaign=free_import_training"
              className={styles.primaryAction}
            >
              <CalendarDays size={17} aria-hidden="true" />
              Join our free live import training
            </Link>
            <p className={styles.primaryHint}>
              Learn to buy and ship from China to Nigeria. Saturdays, 7–8pm WAT
              · live on Zoom.
            </p>
            <div className={styles.routeList}>
              {destinations.map(({ href, title, detail }) => (
                <Link key={href} href={href} className={styles.route}>
                  <span className={styles.routeCopy}>
                    <strong>{title}</strong>
                    <span>{detail}</span>
                  </span>
                  <ArrowUpRight
                    className={styles.routeArrow}
                    size={19}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <section className={styles.more} aria-labelledby="more-heading">
          <h2 id="more-heading">More from Sure Imports</h2>
          <div className={styles.moreGrid}>
            {moreLinks.map(({ href, title }) => (
              <Link key={href} href={href} className={styles.moreLink}>
                <span>{title}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <footer className={styles.footer}>
          <span>Need a hand with your next step?</span>
          <div className={styles.supportAction}>
            <SupportWhatsApp />
          </div>
        </footer>
      </div>
    </main>
  );
}
