import { Suspense } from 'react';
import RegistrationCount from './RegistrationCount';

import { DisclosureSummary } from '@/components/ui/disclosure';
import { pageShareMetadata } from '@/lib/seo/share';
import ThankYouBoard from './ThankYouBoard';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  PackageCheck,
  Ship,
  ShoppingBag,
} from 'lucide-react';
import ThemeToggle from '@/components/home/ThemeToggle';
import { Button } from '@/components/ui/button';
import RegistrationForm from './RegistrationForm';
import HostTrust from './HostTrust';
import TrustedOrganizations from '../components/TrustedOrganizations';
import company from '@/config/company-profile.json';
import styles from './register.module.css';
import { trainingAvailability } from '@/lib/training/store';
import { sessionLabel } from '@/lib/training/policy';
import { currentUser } from '@/lib/auth/current-user';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
const pageUrl = 'https://www.sureimports.com/register';
const pageTitle = 'Free China Import Training in Nigeria';
const trainingSocialImage =
  'https://res.cloudinary.com/djprcwnsz/image/upload/c_fill,g_center,h_630,w_1200/f_jpg,q_auto:good/v1798577771/sureimports/training/social/free-china-import-training-blog-portrait-v3';
const pageDescription =
  'Learn to buy from Alibaba, 1688, Taobao and Pinduoduo and ship to Nigeria. Join Sure Imports’ free live Zoom training on Saturdays, 7–8pm WAT.';
export const metadata: Metadata = pageShareMetadata('/register', {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: 'website',
    url: pageUrl,
    siteName: 'Sure Imports',
    title: `${pageTitle} | Sure Imports`,
    description: pageDescription,
    images: [
      {
        url: trainingSocialImage,
        width: 1200,
        height: 630,
        alt: 'Free live China import training with Tochukwu Nkwocha, Saturdays 7–8pm WAT',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${pageTitle} | Sure Imports`,
    description: pageDescription,
    images: [trainingSocialImage],
  },
});
const lessons = [
  {
    icon: ShoppingBag,
    stage: 'The purchase',
    title: 'You have a product link. What next?',
    text: 'Know what to check on a listing, what information to send us, and how Sure Imports can purchase from a Chinese website on your behalf.',
  },
  {
    icon: PackageCheck,
    stage: 'The costs',
    title: 'What should you budget for?',
    text: 'Understand product costs, purchasing fees and shipping. Learn why packed weight or volume matters, and which costs need confirmation before you commit.',
  },
  {
    icon: Ship,
    stage: 'The journey',
    title: 'How do your goods reach Nigeria?',
    text: 'See how our China warehouse, consolidation and air or sea shipping work together—including when you pay your supplier directly and only need shipping.',
  },
];
const questions = [
  {
    title: 'Is the training really free?',
    text: 'Yes. There is no charge to attend and no obligation to place an order. If you later use our purchasing or shipping services, their normal fees apply.',
  },
  {
    title: 'Who is the class for?',
    text: 'People and businesses buying from Chinese websites and shipping to Nigeria. You can join if you are planning your first order or already buy from suppliers and want to understand our purchasing and shipping services.',
  },
  {
    title: 'How do I join on Saturday?',
    text: 'Register using your name, email and WhatsApp number. We will email your registration details and joining instructions. The class runs live on Zoom from 7pm to 8pm WAT. Bring a product you have in mind and your questions.',
  },
  {
    title: 'Can I choose a different Saturday?',
    text: 'You are registered for the next available Saturday shown on this page. There is no date selection, and you are not enrolled in a recurring weekly class. Each person registers once. If you miss your class, you can reserve the next available session from My Training or your joining-details link after the session ends.',
  },
  {
    title: 'Will I need to set up an account?',
    text: 'We will use your existing Sure Imports account if you have one. If you are new, we will create an account and email a secure password-setup link. You do not need to choose a password before attending the class.',
  },
];
export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{
    previewInvitations?: string;
    previewRegistrations?: string;
  }>;
}) {
  const params = await searchParams;
  const previewTotal =
    process.env.NODE_ENV === 'development' &&
    params.previewRegistrations === '430'
      ? 430
      : undefined;
  const previewInvitations =
    process.env.NODE_ENV === 'development' && params.previewInvitations === '1';
  const [{ open, start: session }, signedIn] = await Promise.all([
    trainingAvailability(),
    currentUser(),
  ]);
  const user = signedIn
    ? await prisma.users.findUnique({
        where: { pidUser: signedIn.pidUser },
        select: {
          userFirstname: true,
          userLastname: true,
          userEmail: true,
          userPhone: true,
        },
      })
    : null;
  const initial = user
    ? {
        name: [user.userFirstname, user.userLastname].filter(Boolean).join(' '),
        email: user.userEmail,
        whatsapp: user.userPhone || '',
      }
    : undefined;
  const date = sessionLabel(session);
  return (
    <div className={styles.landing}>
      {open && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'EducationEvent',
              '@id': `${pageUrl}#session-${session.toISOString().slice(0, 10)}`,
              name: 'Free Sure Imports China Import Training',
              description: pageDescription,
              url: pageUrl,
              startDate: session.toISOString(),
              endDate: new Date(
                session.getTime() + 60 * 60 * 1000,
              ).toISOString(),
              eventAttendanceMode:
                'https://schema.org/OnlineEventAttendanceMode',
              eventStatus: 'https://schema.org/EventScheduled',
              isAccessibleForFree: true,
              location: {
                '@type': 'VirtualLocation',
                name: 'Live on Zoom',
                url: pageUrl,
              },
              organizer: {
                '@type': 'Organization',
                name: 'Sure Imports',
                url: 'https://www.sureimports.com',
              },
              performer: { '@type': 'Person', name: 'Tochukwu Nkwocha' },
              offers: {
                '@type': 'Offer',
                price: 0,
                priceCurrency: 'NGN',
                url: pageUrl,
                availability: 'https://schema.org/InStock',
              },
            }).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" aria-label="Sure Imports home" className={styles.logo}>
            <Image
              src="/email/sureimports-logo-light.png"
              alt="Sure Imports"
              width={440}
              height={70}
              priority
              className="dark:hidden"
            />
            <Image
              src="/email/sureimports-logo-dark.png"
              alt="Sure Imports"
              width={440}
              height={70}
              priority
              className="hidden dark:block"
            />
          </Link>
          <div className={styles.headerRight}>
            <span>Buy. Consolidate. Ship.</span>
            <ThemeToggle lightSurface />
          </div>
        </div>
      </header>
      <main>
        <section className={styles.hero} aria-labelledby="training-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span /> Free live import training
            </p>
            <h1 id="training-title">
              Buy from China.<span>Ship to Nigeria.</span>
            </h1>
            <p className={styles.lead}>
              Learn how to buy from Alibaba, 1688, Taobao and Pinduoduo,
              understand your costs, and get your goods to Nigeria—in one free,
              live class.
            </p>
            <div className={styles.highlights}>
              <span>
                <Check size={15} /> Beginner-friendly
              </span>
              <span>
                <Check size={15} /> 60 minutes on Zoom
              </span>
              <span>
                <Check size={15} /> No payment to register
              </span>
            </div>
            <Suspense fallback={null}>
              <RegistrationCount previewTotal={previewTotal} />
            </Suspense>
            <Button asChild className={styles.mobileShortcut}>
              <a href="#reserve-place">
                Join the free class <ArrowRight size={17} />
              </a>
            </Button>
            <aside
              className={styles.hostSection}
              aria-label="Your host and the business behind the class"
            >
              <div className={styles.host}>
                <div className={styles.hostPhoto}>
                  <Image
                    src="/home/team/tm-tochukwu.jpeg"
                    alt="Your host, Tochukwu Nkwocha"
                    width={132}
                    height={148}
                    sizes="(max-width: 600px) 80px, 116px"
                  />
                </div>
                <div>
                  <span className={styles.hostEyebrow}>Your host</span>
                  <h2>Tochukwu Nkwocha</h2>
                  <p className={styles.hostRole}>Founder, Sure Imports</p>
                  <p className={styles.hostContext}>
                    Practical guidance from the business that helps customers
                    buy, consolidate and ship from China.
                  </p>
                </div>
              </div>
              <HostTrust since={company.incorporatedOn.slice(0, 4)} />
              <div className={styles.businessTrust}>
                <TrustedOrganizations
                  compact
                  label="Some of the businesses we serve"
                />
              </div>
            </aside>
          </div>
          <div className={styles.formColumn} id="reserve-place">
            <RegistrationForm
              date={date}
              sessionIso={session.toISOString()}
              open={open}
              initial={initial}
              preview={process.env.NODE_ENV === 'development'}
            />
            <p className={styles.belowForm}>
              One session. Clear next steps. No obligation to place an order.
            </p>
          </div>
        </section>
        <ThankYouBoard preview={previewInvitations} />
        <section
          className={styles.curriculum}
          aria-labelledby="curriculum-title"
        >
          <div className={styles.sectionIntro}>
            <p className={styles.kicker}>What we’ll work through</p>
            <h2 id="curriculum-title">
              Three questions between
              <br />
              “I found it” and “I’m ready.”
            </h2>
            <p>Understand the process before you place an order.</p>
          </div>
          <div className={styles.lessons}>
            {lessons.map(({ icon: Icon, stage, title, text }, index) => (
              <article className={styles.lesson} key={stage}>
                <div className={styles.lessonTop}>
                  <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    0{index + 1} / {stage}
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className={styles.preparation}>
            <span>Make it useful for you.</span>
            <p>Have a product in mind? Bring the link and your questions.</p>
            <a href="#reserve-place">
              Save my free place <ArrowRight size={16} />
            </a>
          </div>
        </section>
        <section
          className={styles.questions}
          aria-labelledby="training-questions"
        >
          <div>
            <p className={styles.kicker}>Before you register</p>
            <h2 id="training-questions">A little more clarity.</h2>
            <p>
              Free to join. Live on Zoom.
              <br />
              Built around buying and shipping to Nigeria.
            </p>
          </div>
          <div className={styles.answers}>
            {questions.map((question) => (
              <details key={question.title}>
                <DisclosureSummary>{question.title}</DisclosureSummary>
                <p>{question.text}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div>
          <strong>{company.legalName}</strong>
          <span>
            Buying and shipping from China since{' '}
            {company.incorporatedOn.slice(0, 4)}.
          </span>
        </div>
        <nav aria-label="Training page help and policies">
          <a href="/contact-us#contact-options">Need help?</a>
          <a href="/privacy-policy">Privacy</a>
          <a href="/terms-and-conditions">Terms</a>
        </nav>
      </footer>
    </div>
  );
}
