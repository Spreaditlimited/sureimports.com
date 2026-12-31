import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CampaignDetails from '@/components/group-buy/CampaignDetails';
import { currentUser } from '@/lib/auth/current-user';
import {
  campaign,
  campaignInterest,
  publicCampaign,
  jsonSafe,
} from '@/lib/group-buy/store';
import styles from '@/components/group-buy/group-buy.module.css';
export const dynamic = 'force-dynamic';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const c = await campaign((await params).slug);
  if (!c) return { title: 'Group Buy not found', robots: { index: false } };
  return {
    title: c.title + ' | Sure Imports Group Buy',
    description: c.summary,
    alternates: {
      canonical: 'https://www.sureimports.com/group-buy/' + c.slug,
    },
    robots: { index: c.visibility === 'PUBLIC' },
    openGraph: {
      title: c.title,
      description: c.summary,
      images: [{ url: c.imageUrl, alt: c.title }],
    },
  };
}
export default async function CampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [raw, user] = await Promise.all([
    campaign((await params).slug),
    currentUser(),
  ]);
  if (!raw) notFound();
  const c: any = jsonSafe(publicCampaign(raw));
  c.myInterest = await campaignInterest(raw, user?.pidUser || null);
  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className={styles.container}>
          <Link
            href="/group-buy"
            className="mb-7 inline-block text-sm text-primary"
          >
            ← All Group Buys
          </Link>
          <CampaignDetails campaign={c} signedIn={!!user} />
        </div>
      </main>
      <Footer />
    </>
  );
}
