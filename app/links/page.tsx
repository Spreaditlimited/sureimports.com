import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Play } from 'lucide-react';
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
      <div className={styles.shell}>
        <header className={styles.intro}>
          <Link href="/" className={styles.brand} aria-label="Sure Imports home">
            <Image
              src="/email/sureimports-logo-light.png"
              alt="Sure Imports"
              width={440}
              height={70}
              priority
            />
          </Link>
          <p className={styles.kicker}>SURE IMPORTS · QUICK LINKS</p>
          <h1>Find your way.</h1>
          <p className={styles.introCopy}>Shop, source and ship from China. Choose where you want to begin.</p>
        </header>

        <nav className={styles.mainNav} aria-label="Shop and services">
          <Link href="/buy-from-chinese-websites/video" className={`${styles.route} ${styles.featured}`}>
            <span className={styles.number}>01</span>
            <span className={styles.routeCopy}>
              <span className={styles.videoLabel}><Play size={11} fill="currentColor" aria-hidden="true" /> VIDEO GUIDE</span>
              <strong>Buy from 1688 & Chinese websites</strong>
              <span>Watch how to place your order with Sure Imports</span>
            </span>
            <ArrowUpRight className={styles.routeArrow} size={20} aria-hidden="true" />
          </Link>

          <div className={styles.routeList}>
            {destinations.map(({ href, title, detail }, index) => (
              <Link key={href} href={href} className={styles.route}>
                <span className={styles.number}>{String(index + 2).padStart(2, '0')}</span>
                <span className={styles.routeCopy}>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </span>
                <ArrowUpRight className={styles.routeArrow} size={19} aria-hidden="true" />
              </Link>
            ))}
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
          <div className={styles.supportAction}><SupportWhatsApp /></div>
        </footer>
      </div>
    </main>
  );
}
