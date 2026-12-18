import { commerceMetadata } from '@/lib/commerce-content/metadata';
import { commerceDocuments } from '@/lib/commerce-content/server';
import { CommerceContentProvider } from '@/components/commerce/CommerceContent';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import './vehicles.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { BackToTopButton } from '@/app/(home)/components/BackToTopButton';
export async function generateMetadata() {
  return commerceMetadata('seo.cars.layout', {
    title: {
      default: 'Electric Cars & Commercial Vehicles from China',
      template: '%s | Sure Imports Vehicles',
    },
    description:
      'Explore electric vans, passenger vehicles and cargo trucks from China. Transparent Naira pricing, bank-transfer payments and tracked import orders.',
  });
}
export default async function CarsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CommerceContentProvider documents={await commerceDocuments('cars')}>
      <div className="public-site-theme">
        <Navbar />
        <div className="vehicles-site min-h-screen pt-20">
          <div className="vehicle-subnav">
            <CommerceLink
              href="/cars"
              className="vehicle-shop-name"
              document="ui.app.cars.layout"
            >
              <CommerceCopy
                document="ui.app.cars.layout"
                field="text_97dcbf69"
                fallback="Vehicles{s0}"
                slots={{
                  s0: (
                    <span>
                      <CommerceCopy
                        document="ui.app.cars.layout"
                        field="text_2ce44ae6"
                        fallback="Cars & commercial EVs"
                      />
                    </span>
                  ),
                }}
              />
            </CommerceLink>
            <nav aria-label="Vehicle navigation">
              <CommerceLink href="/cars#range" document="ui.app.cars.layout">
                <CommerceCopy
                  document="ui.app.cars.layout"
                  field="text_fb3ebc5"
                  fallback="All vehicles"
                />
              </CommerceLink>
              <CommerceLink
                href="/cars#ownership-guides"
                document="ui.app.cars.layout"
              >
                <CommerceCopy
                  document="ui.app.cars.layout"
                  field="text_43fa85db"
                  fallback="Ownership guides"
                />
              </CommerceLink>
              <CommerceLink href="/cars#faqs" document="ui.app.cars.layout">
                <CommerceCopy
                  document="ui.app.cars.layout"
                  field="text_2d7f6d58"
                  fallback="FAQs"
                />
              </CommerceLink>
            </nav>
            <CommerceLink
              href="/dashboard/vehicles"
              className="vehicle-orders-link"
              document="ui.app.cars.layout"
            >
              <CommerceCopy
                document="ui.app.cars.layout"
                field="text_b1bdfa2d"
                fallback="My vehicle orders {s0}"
                slots={{
                  s0: <ArrowUpRight size={15} aria-hidden="true" />,
                }}
              />
            </CommerceLink>
          </div>
          {<CommerceLiteral document="ui.app.cars.layout" value={children} />}
        </div>
        <Footer />
        <WhatsAppButton
          waID="CUR7YKW3K3RBA1"
          message="Hello! I'd like to ask about your services."
          position="bottom-left"
        />
        <BackToTopButton />
      </div>
    </CommerceContentProvider>
  );
}
