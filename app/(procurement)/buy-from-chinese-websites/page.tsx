import { DisclosureSummary } from '@/components/ui/disclosure';
import { videoThumbnail } from '@/lib/website-videos/policy';
import GoogleReviews from '@/components/reviews/GoogleReviews';
import ServiceHero from '@/components/home/ServiceHero';
import pageStyles from '@/components/home/PublicServicePage.module.css';
import styles from './service-content.module.css';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PublicOrderFlow from './components/PublicOrderFlow';
import Header from '@/app/(home)/components/Navigation';
import Footer from '@/app/(home)/components/Footer';
import { JsonLdScript } from '@/components/seo/JsonLd';
import YouTubeFrame from '@/components/uix/YouTubeFrame';
import { LINESCOUT_BULK_SOURCING_URL } from '@/lib/linescoutLinks';

const baseUrl = 'https://www.sureimports.com';
const pageUrl = `${baseUrl}/buy-from-chinese-websites`;
import { procurementVideo } from '@/lib/website-videos/public';
import { videoSchema } from '@/lib/website-videos/policy';

export const revalidate = 60;

const platforms = [
  '1688',
  'Alibaba',
  'Taobao',
  'Pinduoduo',
  'DHgate',
  'Made-in-China',
  'Tmall',
  'VIP.com',
];

const process = [
  {
    title: 'Add the exact products',
    text: 'Choose a destination, shipping method and website. Add each product link, quantity, supplier price and the variants you want us to buy.',
  },
  {
    title: 'Review your estimate',
    text: 'Save the order to your account, confirm your delivery details and review the goods value, purchasing fee, applicable VAT and estimated shipping before paying.',
  },
  {
    title: 'Pay for purchasing',
    text: 'Pay the amount shown in your dashboard. We use your order details to arrange the purchase; stock or price changes may need your attention before we can proceed.',
  },
  {
    title: 'Receive and ship',
    text: 'Suppliers send the goods to our China warehouse. We bring the order together, confirm shipping charges and coordinate onward shipping to your destination.',
  },
];

const serviceRoutes = [
  {
    title: 'I have product links',
    text: 'Build your order here so we can purchase the specified products and arrange shipping.',
    href: '#start-order',
    action: 'Add your products',
  },
  {
    title: 'I have already bought the goods',
    text: 'Have your suppliers deliver to our warehouse. We can consolidate eligible purchases and ship them by air or sea.',
    href: '/ship-with-us',
    action: 'Arrange shipping only',
  },
  {
    title: 'I only need to pay a supplier',
    text: 'Use our supplier payment service when you have agreed the purchase and need help making the payment.',
    href: '/china-supplier-payment-service-nigeria',
    action: 'Pay your supplier',
  },
  {
    title: 'I need help finding the product',
    text: 'Use LineScout for supplier sourcing, bulk stock or white-label production. Organisations can use our corporate sourcing service.',
    href: LINESCOUT_BULK_SOURCING_URL,
    action: 'Find a supplier with LineScout',
  },
];

const checks = [
  'A working product link and the exact colour, size, model or specification',
  'Quantity and unit of sale: one piece, a pair, a set or a carton',
  'Supplier unit price in the selected currency; keep each order in one currency',
  'Packed weight per item for kg-based shipping, or volume per item for CBM-based shipping, where required',
  'Any batteries, liquids, powders or other handling requirements',
  'Any checks, tests or inspection you need agreed before onward shipping',
];

const costItems = [
  {
    title: 'Products',
    text: 'The selected unit price multiplied by quantity. A listing’s lowest advertised price may cover a different variant or a larger quantity than you need.',
  },
  {
    title: 'Purchasing fee and VAT',
    text: 'Our purchasing fee is calculated on the goods value. For Nigeria, applicable VAT is calculated on that fee. Your dashboard shows the applicable percentages and amounts before payment.',
  },
  {
    title: 'Shipping within China',
    text: 'Enter the supplier’s delivery charge to our China warehouse for each product, in the same currency as its price. Enter 0 for free delivery or leave it blank if you do not know. Unknown charges are confirmed by our buyer and included when your order is reconciled. For a shared delivery charge, enter it once and use 0 on the other products. Our buyer checks these charges before purchasing.',
  },
  {
    title: 'International shipping',
    text: 'The estimate uses your selected route and entered measurement. Air uses kg and Nigeria sea shipping uses CBM. Phones and laptops to Nigeria have a separate per-device shipping charge.',
  },
];

const faqs = [
  {
    question: 'How do I buy from 1688 in Nigeria through Sure Imports?',
    answer:
      'Choose 1688 in the order builder, enter the supplier’s RMB prices and add product links, quantities and specifications. Sign in to save the order, confirm your delivery details and review the full estimate before payment. We arrange purchasing and shipping through your Sure Imports order.',
  },
  {
    question: 'Can I order from Taobao and ship to Nigeria?',
    answer:
      'Yes. Submit the Taobao product link and the exact size, colour or variant here. With our buying service, the supplier sends to our China warehouse and we arrange onward shipping to Nigeria. You do not need the seller to offer direct Nigeria delivery for this route; the product must be suitable for the selected shipping method.',
  },
  {
    question: 'How do I order from Pinduoduo to Nigeria?',
    answer:
      'Choose Pinduoduo, add a working product link and enter the price in RMB. Specify the exact option and quantity rather than relying on the main product photo. We arrange the purchase and shipment through our China warehouse. If the link or offer is unclear, contact us before paying so we can clarify what you want to buy.',
  },
  {
    question: 'Which Chinese websites can I buy from?',
    answer:
      'The builder has options for 1688, Taobao, Pinduoduo and Alibaba, plus Other website for another supplier link. Alibaba orders in this flow use USD; the Chinese domestic shop options use RMB. Other website lets you select RMB or USD. Keep products in the same currency within an order and confirm unfamiliar websites with us before payment.',
  },
  {
    question: 'Is shipping included in my first payment?',
    answer:
      'Your initial order total includes estimated shipping as well as the goods value, purchasing fee and applicable VAT. After the goods arrive at our China warehouse, actual shipping charges are reconciled against the estimate. If there is an additional shipping amount to pay, it appears in your dashboard; it is not a second charge for the entire shipment.',
  },
  {
    question: 'Can several suppliers’ products ship together?',
    answer:
      'Yes. We bring the purchases in your order together at our China warehouse before onward shipping. Arrival depends on each supplier, so one late delivery can hold up a combined shipment. If some goods are urgent, discuss a separate shipment and its cost with us before dispatch.',
  },
  {
    question: 'Can I ship goods I have already purchased?',
    answer:
      'Use Ship With Us for shipping only. Your suppliers can send goods to our China warehouse for consolidation and air or sea shipping. We typically create a private WhatsApp group with our Nigeria and China teams to coordinate your shipment. Obtain the current warehouse address and shipment labelling instructions before asking a supplier to dispatch.',
  },
  {
    question:
      'Does this service include a full product inspection or warranty?',
    answer:
      'Tell us what needs checking before purchase or onward dispatch. Receiving a carton is different from testing every item or performing a factory inspection; agree the required work with us. Do not assume that a product sourced from your chosen website has the same warranty as a gadget sold directly through the Sure Imports shop.',
  },
  {
    question: 'Where do I receive my order in Nigeria?',
    answer:
      'Nigeria-bound orders arrive at our Lagos office for pickup or local forwarding. Confirm any onward delivery charge and arrangement for your address. The international shipping estimate should not be treated as an automatic doorstep-delivery quote for every Nigerian location.',
  },
];

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Buy From Chinese Websites in Nigeria',
  url: pageUrl,
  provider: {
    '@type': 'Organization',
    name: 'Sure Imports',
    url: baseUrl,
  },
  areaServed: {
    '@type': 'Country',
    name: 'Nigeria',
  },
  serviceType: 'China product buying and procurement support',
  description:
    'Product buying support for Nigerians purchasing from 1688, Alibaba, Taobao, Pinduoduo, DHgate and other Chinese websites.',
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
};

const inlineServiceLinkClass =
  'font-bold text-brand-orange-600 underline decoration-brand-orange-300 underline-offset-4 transition hover:text-brand-orange-700 dark:text-brand-orange-400 dark:decoration-brand-orange-500/60 dark:hover:text-brand-orange-300';

function renderFaqAnswer(question: string, answer: string) {
  return (
    <>
      {answer}
      {question === 'Can I ship goods I have already purchased?' && (
        <>
          {' '}
          <Link href="/ship-with-us" className={inlineServiceLinkClass}>
            Start a shipping-only request
          </Link>
          .
        </>
      )}
      {question === 'How do I order from Pinduoduo to Nigeria?' && (
        <>
          {' '}
          <Link
            href="/contact-us#contact-options"
            className={inlineServiceLinkClass}
          >
            Contact our team
          </Link>
          .
        </>
      )}
    </>
  );
}

export default async function BuyFromChineseWebsitesPage() {
  const video = await procurementVideo();
  const currentVideoId = video.videoId;
  const currentVideoSchema = videoSchema(video);
  return (
    <>
      <JsonLdScript data={[serviceSchema, faqSchema, currentVideoSchema]} />
      <Header />
      <main
        className={`${pageStyles.page} ${styles.page}`}
        data-si-page-theme="service"
      >
        {/* --- HERO SECTION --- */}
        <ServiceHero
          eyebrow="Buying from China"
          title="Buy from Chinese websites."
          description="Choose products from 1688, Taobao, Alibaba or Pinduoduo. We arrange purchasing and shipping from China to Nigeria and other available destinations. Start with the exact links and specifications."
          summaryTitle="Many products. One order."
          primary={{ href: '#start-order', label: 'Start your order' }}
          secondary={{ href: '#how-it-works', label: 'See how it works' }}
          steps={[
            {
              title: 'Choose your route',
              description:
                'Select your destination and an available shipping method.',
            },
            {
              title: 'Add your products',
              description:
                'Choose a shop, paste links and add the details you have.',
            },
            {
              title: 'Continue when you’re ready',
              description:
                'Your draft stays in this browser. Sign in to create your order.',
            },
          ]}
        />

        <div
          className={styles.platformStrip}
          aria-label="Supported shopping websites"
        >
          <div className={styles.container}>
            <p>Shop from</p>
            <ul>
              {platforms.map((platform) => (
                <li key={platform}>{platform}</li>
              ))}
            </ul>
          </div>
        </div>

        <section
          id="how-it-works"
          className={`${styles.section} ${styles.walkthrough}`}
          aria-labelledby="process-title"
        >
          <div className={styles.container}>
            <header className={styles.sectionHeading}>
              <p className={styles.eyebrow}>From product link to shipment</p>
              <h2 id="process-title">How your order works</h2>
              <p>
                You choose what to buy. Review the costs in your account before
                paying, then follow your purchase and shipment through Sure
                Imports.
              </p>
            </header>
            <div className={styles.walkthroughGrid}>
              <div>
                <div className={styles.videoFrame}>
                  <YouTubeFrame
                    loadImmediately
                    videoId={currentVideoId}
                    title={video.title}
                    thumbnailQuality="hqdefault"
                    poster={videoThumbnail(currentVideoId).url.replace(
                      'https://www.sureimports.com',
                      '',
                    )}
                  />
                </div>
                <Link
                  href="/buy-from-chinese-websites/video"
                  className={styles.videoLink}
                >
                  Watch the full buying guide{' '}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <ol className={styles.processList}>
                {process.map((item, index) => (
                  <li key={item.title}>
                    <span className={styles.stepNumber} aria-hidden="true">
                      0{index + 1}
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Order builder */}
        <section id="start-order" className={styles.orderSection}>
          <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className={pageStyles.formFrame}>
              <div className={styles.formPadding}>
                <Suspense fallback={null}>
                  <PublicOrderFlow />
                </Suspense>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="order-costs" className={styles.section}>
          <div className={styles.container}>
            <header className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Understand your estimate</p>
              <h2 id="order-costs">What makes up your order total?</h2>
              <p>
                The goods value in the builder is a starting point. Your
                dashboard adds the purchasing fee, applicable VAT and estimated
                shipping before payment. Nigeria orders are payable in naira
                using the rates applied to your order.
              </p>
            </header>
            <div className={styles.costLayout}>
              <dl className={styles.costGrid}>
                {costItems.map((item) => (
                  <div key={item.title}>
                    <dt>{item.title}</dt>
                    <dd>{item.text}</dd>
                  </div>
                ))}
              </dl>
              <aside
                className={styles.costNote}
                aria-labelledby="shipping-balance-title"
              >
                <h3 id="shipping-balance-title">
                  From estimate to final shipping
                </h3>
                <p>
                  Estimated shipping is included initially. Once the goods
                  arrive, actual shipping is reconciled against that estimate.
                  If the final charge is higher, your dashboard shows the
                  additional amount to pay.
                </p>
                <p>
                  The available shipping rates include freight, customs
                  clearance and taxes. Product costs and our purchasing fee are
                  separate. Confirm any inspection, repacking or other requested
                  work with us, as well as local forwarding from Lagos, before
                  treating the estimate as your complete budget.
                </p>
                <Link
                  href="/shipping-rate#shipping-rates"
                  className={inlineServiceLinkClass}
                >
                  Check current shipping rates{' '}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <p className={styles.smallNote}>
                  Select Nigeria in the table and check the currency and billing
                  unit. Your dashboard also shows the minimum order value before
                  payment.
                </p>
              </aside>
            </div>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.preparation}`}
          aria-labelledby="preparation-title"
        >
          <div className={`${styles.container} ${styles.preparationGrid}`}>
            <header className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Before you submit</p>
              <h2 id="preparation-title">Give us the details that matter.</h2>
              <p>
                The listing photo alone is not an order instruction. Tell us
                exactly which option to buy and ask the supplier for packing
                measurements. If a required detail is missing, contact us before
                entering a guess.
              </p>
            </header>
            <ul className={styles.checklist}>
              {checks.map((check) => (
                <li key={check}>
                  <CheckCircle2 size={19} aria-hidden="true" />
                  <span>{check}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          className={styles.section}
          aria-labelledby="service-choice-title"
        >
          <div className={styles.container}>
            <header className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Choose the right service</p>
              <h2 id="service-choice-title">
                Where are you in the buying process?
              </h2>
              <p>
                Start here when you have product links and want us to buy. If
                you have already paid a supplier or still need to find one,
                choose the service that matches the work you need.
              </p>
            </header>
            <div className={styles.routeGrid}>
              {serviceRoutes.map((item) => (
                <div key={item.title} className={styles.routeItem}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <Link href={item.href} className={inlineServiceLinkClass}>
                    {item.action}
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
            <p className={styles.corporateLink}>
              Buying for an organisation?{' '}
              <Link
                href="/corporate-sourcing"
                className={inlineServiceLinkClass}
              >
                Discuss corporate sourcing
              </Link>
              .
            </p>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.guidesSection}`}
          aria-labelledby="buyer-guides-title"
        >
          <div className={`${styles.container} ${styles.guidesLayout}`}>
            <header className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Before choosing a supplier</p>
              <h2 id="buyer-guides-title">
                Buying from a website that does not deliver to Nigeria?
              </h2>
              <p>
                Our buying route does not depend on the seller offering direct
                Nigeria delivery. We arrange the purchase and delivery to our
                China warehouse, then the international shipment. We must still
                confirm that your goods can travel on the selected route.
              </p>
              <p>
                Use these guides for platform-specific decisions. Keep the exact
                variant, quantity and supplier price in your order record.
              </p>
            </header>
            <nav
              className={styles.guideLinks}
              aria-label="Chinese website buying guides"
            >
              {[
                [
                  'Compare Chinese shopping platforms',
                  '/blog/1688-vs-taobao-vs-alibaba-vs-aliexpress-best-china-website-for-nigerians',
                ],
                [
                  'How to buy from 1688 safely',
                  '/blog/how-to-buy-from-1688-and-ship-to-nigeria-safely',
                ],
                [
                  'How to buy from Alibaba safely',
                  '/blog/how-to-buy-from-alibaba-and-ship-to-nigeria-safely-in-2026',
                ],
                [
                  'Alibaba vs 1688 for Nigerians',
                  '/blog/alibaba-vs-1688-which-is-better-for-nigerian-importers-in-2026',
                ],
                [
                  'Paying Chinese suppliers safely',
                  '/blog/how-to-pay-chinese-suppliers-from-nigeria-safely-in-2026',
                ],
                [
                  'Cost of shipping to Nigeria',
                  '/blog/cost-of-shipping-from-china-to-nigeria-in-2026-air-sea-express-breakdown',
                ],
              ].map(([title, href]) => (
                <Link key={href} href={href}>
                  <span>{title}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </div>
        </section>

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <GoogleReviews />
        </div>

        <section
          className={`${styles.section} ${styles.faqSection}`}
          aria-labelledby="faq-title"
        >
          <div className={`${styles.container} ${styles.faqLayout}`}>
            <header className={styles.sectionHeading}>
              <p className={styles.eyebrow}>Questions before you order</p>
              <h2 id="faq-title">Buying from China FAQs</h2>
              <p>
                Find the right buying route, understand your payment and plan
                how your goods reach Nigeria.
              </p>
              <Link
                href="/contact-us#contact-options"
                className={inlineServiceLinkClass}
              >
                Ask our team <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </header>
            <div className={styles.faqList}>
              {faqs.map((faq) => (
                <details key={faq.question}>
                  <DisclosureSummary>
                    <span>{faq.question}</span>
                  </DisclosureSummary>
                  <div className={styles.faqAnswer}>
                    <p>{renderFaqAnswer(faq.question, faq.answer)}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
