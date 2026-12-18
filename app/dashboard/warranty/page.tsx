import { notFound } from 'next/navigation';
import WarrantyWorkspace from '@/components/warranty/WarrantyWorkspace';
import { warrantyEnabled } from '@/lib/warranty/http';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Warranty claims',
  robots: { index: false, follow: false },
};
export default function WarrantyPage() {
  if (!warrantyEnabled()) notFound();
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <WarrantyWorkspace />
    </div>
  );
}
