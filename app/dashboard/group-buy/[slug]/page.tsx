import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/current-user';
import {
  campaign,
  campaignInterest,
  settings,
  publicCampaign,
  jsonSafe,
} from '@/lib/group-buy/store';
import CampaignDetails from '@/components/group-buy/CampaignDetails';
import styles from '@/components/group-buy/group-buy.module.css';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Join a Group Buy',
  robots: { index: false, follow: false },
};
export default async function GroupBuyDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await currentUser();
  if (!user)
    redirect(
      '/auth/login?next=' + encodeURIComponent('/dashboard/group-buy/' + slug),
    );
  const [raw, config] = await Promise.all([campaign(slug), settings()]);
  if (!raw) notFound();
  return (
    <main className={styles.workspace}>
      <Link
        href="/dashboard/group-buy"
        className="mb-7 inline-block text-sm text-primary"
      >
        ← Explore Group Buys
      </Link>
      <CampaignDetails
        campaign={{
          ...jsonSafe(publicCampaign(raw)),
          myInterest: await campaignInterest(raw, user.pidUser),
        }}
        internal
        signedIn
        enabled={!!config?.enabled}
      />
    </main>
  );
}
