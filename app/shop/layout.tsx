import { commerceDocuments } from '@/lib/commerce-content/server';
import { CommerceContentProvider } from '@/components/commerce/CommerceContent';

import React from 'react';
import { ShopCartProvider } from '@/app/context/ShopCartContext';

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CommerceContentProvider documents={await commerceDocuments('shop')}>
      <ShopCartProvider>
        <div className="public-site-theme contents">{children}</div>
      </ShopCartProvider>
    </CommerceContentProvider>
  );
}
