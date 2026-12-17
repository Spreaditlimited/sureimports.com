import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import './vehicles.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { BackToTopButton } from '@/app/(home)/components/BackToTopButton';

export const metadata: Metadata = {
  title: {
    default: 'Electric Cars & Commercial Vehicles from China',
    template: '%s | Sure Imports Vehicles',
  },
  description:
    'Explore electric vans, passenger vehicles and cargo trucks from China. Transparent Naira pricing, bank-transfer payments and tracked import orders.',
};
export default function CarsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="public-site-theme">
      <Navbar />
      <div className="vehicles-site min-h-screen pt-20">
        <div className="vehicle-subnav">
          <Link href="/cars" className="vehicle-shop-name">
            Vehicles<span>Cars &amp; commercial EVs</span>
          </Link>
          <nav aria-label="Vehicle navigation">
            <Link href="/cars#range">All vehicles</Link>
            <Link href="/cars#ownership-guides">Ownership guides</Link>
            <Link href="/cars#faqs">FAQs</Link>
          </nav>
          <Link href="/dashboard/vehicles" className="vehicle-orders-link">
            My vehicle orders <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {children}
      </div>
      <Footer />
      <WhatsAppButton
        waID="CUR7YKW3K3RBA1"
        message="Hello! I'd like to ask about your services."
        position="bottom-left"
      />
      <BackToTopButton />
    </div>
  );
}
