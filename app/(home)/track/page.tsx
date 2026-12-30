import { pageShareMetadata } from '@/lib/seo/share';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TrackingClient from './TrackingClient';

export const metadata: Metadata = pageShareMetadata("/track", {
  title: 'Track Your Shipment',
  description:
    'Track international shipments from China to Nigeria or local deliveries in Nigeria with Fez.',
  alternates: { canonical: 'https://www.sureimports.com/track' },
});

export default async function TrackShipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const query = await searchParams;
  return (
    <>
      <Navbar forceLightNavbar />
      <TrackingClient
        initialKind={query.type === 'local' ? 'local' : 'international'}
      />
      <Footer />
    </>
  );
}
