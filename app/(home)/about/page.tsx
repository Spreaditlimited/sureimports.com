import * as React from 'react';
import type { Metadata } from 'next';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import pageStyles from '@/components/home/PublicServicePage.module.css';
import AboutUs from '../components/AboutUs';
import company from '@/config/company-profile.json';
import licence from '@/config/ncc-licence.json';

export const metadata: Metadata = {
  title: { absolute: 'Our Story | About Sure Imports' },
  description:
    'Meet Sure Importers Limited, formerly Spreadit Limited. Our story since 2018, CAC registration, NCC licence, China sourcing, shipping and shops.',
  alternates: {
    canonical: 'https://www.sureimports.com/about',
  },
  openGraph: {
    title: 'Our Story | About Sure Imports',
    description:
      'From Spreadit to Sure Imports: helping people and businesses source, buy and ship from China since 2018.',
    url: 'https://www.sureimports.com/about',
    type: 'website',
  },
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className={pageStyles.page} data-si-page-theme="service">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'AboutPage',
              '@id': 'https://www.sureimports.com/about#page',
              url: 'https://www.sureimports.com/about',
              name: 'The Sure Imports story',
              mainEntity: {
                '@type': 'Organization',
                '@id': 'https://www.sureimports.com/#organization',
                name: company.brandName,
                legalName: company.legalName,
                alternateName: company.formerLegalName,
                foundingDate: company.incorporatedOn,
                identifier: [
                  {
                    '@type': 'PropertyValue',
                    propertyID: 'CAC registration number',
                    value: company.cacNumber,
                  },
                  {
                    '@type': 'PropertyValue',
                    propertyID: 'NCC licence number',
                    value: licence.licenceNumber,
                  },
                ],
                founder: { '@type': 'Person', name: company.founder },
              },
            }).replace(/</g, '\\u003c'),
          }}
        />
        <AboutUs />
      </main>
      <Footer />
    </>
  );
}
