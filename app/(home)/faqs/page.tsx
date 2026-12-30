import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroPill from '@/components/home/HeroPill';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo/schema';
import { pageShareMetadata } from '@/lib/seo/share';
import { getPublicFaqs } from '@/lib/faqs/public';
import { nigeriaFaqRates } from '@/lib/faqs/rates';
import { faqCount, defaultFaqSeo } from '@/lib/faqs/policy';
import FaqLibrary from './FaqLibrary';
import LiveRates from './LiveRates';
import styles from './faqs.module.css';
export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const snapshot = await getPublicFaqs();
  const seo = snapshot?.document.seo || defaultFaqSeo;
  return pageShareMetadata('/faqs', {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: 'https://www.sureimports.com/faqs' },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  });
}
export default async function FaqPage() {
  const [snapshot, rates] = await Promise.all([
    getPublicFaqs(),
    nigeriaFaqRates(),
  ]);
  const document = snapshot?.document;
  const questions =
    document?.sections.flatMap((section) => section.items) || [];
  const schema = generateFAQSchema(questions);
  const pageUrl = 'https://www.sureimports.com/faqs';
  const faqSchema = {
    ...schema,
    '@id': `${pageUrl}#faqs`,
    url: pageUrl,
    inLanguage: 'en-NG',
    mainEntity: schema.mainEntity.map((item, index) => ({
      ...item,
      '@id': `${pageUrl}#faq-${questions[index].id}`,
      url: `${pageUrl}#faq-${questions[index].id}`,
    })),
  };
  return (
    <>
      <Navbar />
      <main className={styles.page} data-si-page-theme="service">
        <div className={styles.container}>
          <header className={styles.hero}>
            <HeroPill>YOUR QUESTIONS, ANSWERED</HeroPill>
            <h1>{document?.title || 'How can we help?'}</h1>
            <p>
              {document?.intro ||
                'Our team can help with buying, sourcing, shipping and your Sure Imports order.'}
            </p>
            {document && (
              <div className={styles.heroMeta}>
                <span>{faqCount(document)} practical answers</span>
                <span>{document.sections.length} topics</span>
                <span>China to Nigeria, explained</span>
              </div>
            )}
          </header>
          {document ? (
            <>
              <FaqLibrary
                document={document}
                liveRates={
                  <LiveRates financial={snapshot?.financial} rates={rates} />
                }
              />
              <JsonLdScript
                data={[
                  faqSchema,
                  generateBreadcrumbSchema([
                    { name: 'Home', url: '/' },
                    { name: 'FAQs', url: '/faqs' },
                  ]),
                ]}
              />
            </>
          ) : (
            <section className={styles.empty}>
              <h2>Our answers are being prepared.</h2>
              <p>In the meantime, tell our team what you need help with.</p>
              <Link href="/contact-us#contact-options">Contact our team</Link>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
