import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CarFront,
  CircleHelp,
  CreditCard,
  FileText,
  PackageSearch,
  Play,
  Ship,
  ShoppingBag,
} from 'lucide-react';
import styles from './LinksPage.module.css';

const canonical = 'https://www.sureimports.com/links';

export const metadata: Metadata = {
  title: 'Explore Sure Imports',
  description:
    'Find the right Sure Imports page for buying from Chinese websites, shopping for gadgets and cars, sourcing products, shipping and supplier payments.',
  alternates: { canonical },
  openGraph: {
    title: 'Explore Sure Imports',
    description: 'One place to find the Sure Imports service or shop you need.',
    url: canonical,
  },
  robots: { index: false, follow: true },
};

const primaryLinks = [
  {
    href: '/shop',
    title: 'Shop gadgets',
    description: 'Phones, laptops and more · Delivery across Nigeria',
    icon: ShoppingBag,
  },
  {
    href: '/cars',
    title: 'Explore cars & EVs',
    description: 'Browse vehicles and request an import quote',
    icon: CarFront,
  },
  {
    href: '/source-products-from-china',
    title: 'Source a product',
    description: 'Find suppliers and buy with help from our team',
    icon: PackageSearch,
  },
  {
    href: '/ship-with-us',
    title: 'Ship from China',
    description: 'Already bought your goods? Arrange shipping',
    icon: Ship,
  },
  {
    href: '/china-supplier-payment-service-nigeria',
    title: 'Pay a Chinese supplier',
    description: 'Supplier payment support from Nigeria',
    icon: CreditCard,
  },
];

const helpfulLinks = [
  { href: '/supplier-intelligence', title: 'Supplier reports & free catalogues', icon: FileText },
  { href: '/shipping-rate', title: 'Check shipping rates', icon: Ship },
  { href: '/track', title: 'Track a shipment', icon: PackageSearch },
  { href: '/blog', title: 'Read import guides', icon: BookOpen },
  { href: '/contact-us', title: 'Contact Sure Imports', icon: CircleHelp },
];

export default function LinksPage() {
  return (
    <main className={styles.page}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.shell}>
        <header className={styles.intro}>
          <Link href="/" className={styles.brand} aria-label="Sure Imports home">
            <Image
              src="/email/sureimports-logo-dark.png"
              alt="Sure Imports"
              width={440}
              height={70}
              priority
            />
          </Link>
          <span className={styles.eyebrow}>YOUR SHORTCUT TO SURE IMPORTS</span>
          <h1>What would you like to do?</h1>
          <p>Pick a route below. We’ll take you straight to the right place.</p>
        </header>

        <section className={styles.section} aria-labelledby="start-heading">
          <h2 id="start-heading" className={styles.sectionHeading}>Start here</h2>
          <Link href="/buy-from-chinese-websites/video" className={styles.featured}>
            <span className={styles.playIcon} aria-hidden="true"><Play size={23} fill="currentColor" /></span>
            <span className={styles.featuredCopy}>
              <span className={styles.featuredLabel}>WATCH THE WALKTHROUGH</span>
              <strong>Order from 1688 & Chinese websites</strong>
              <span>See how to turn a product link into a Sure Imports order.</span>
            </span>
            <ArrowUpRight className={styles.featuredArrow} size={22} aria-hidden="true" />
          </Link>
        </section>

        <section className={styles.section} aria-labelledby="explore-heading">
          <h2 id="explore-heading" className={styles.sectionHeading}>Shop & services</h2>
          <div className={styles.linkList}>
            {primaryLinks.map(({ href, title, description, icon: Icon }) => (
              <Link key={href} href={href} className={styles.linkCard}>
                <span className={styles.iconBox} aria-hidden="true"><Icon size={22} strokeWidth={1.8} /></span>
                <span className={styles.linkCopy}>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </span>
                <ArrowRight className={styles.arrow} size={20} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="help-heading">
          <h2 id="help-heading" className={styles.sectionHeading}>More ways to explore</h2>
          <div className={styles.helpList}>
            {helpfulLinks.map(({ href, title, icon: Icon }) => (
              <Link key={href} href={href} className={styles.helpLink}>
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{title}</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <footer className={styles.footer}>
          <span className={styles.footerMark}>SI</span>
          <p>Buy better. Ship smarter. Build from China.</p>
          <Link href="/">Visit sureimports.com <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </footer>
      </div>
    </main>
  );
}
