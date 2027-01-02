import WarehouseWorkspace from '@/components/warehouse/WarehouseWorkspace';
import { resolveWarehouseCustomer } from '@/lib/warehouse/customer';
import { warehouseAccess } from '@/lib/warehouse/store';
import { prisma } from '@/lib/prisma';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
export const dynamic = 'force-dynamic';
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ account?: string }>;
}) {
  const { id } = await params;
  let actor;
  try {
    actor = await resolveWarehouseCustomer();
  } catch {
    redirect(
      `/auth/login?next=${encodeURIComponent('/dashboard/warehouse/' + encodeURIComponent(id))}`,
    );
  }
  const query = await searchParams;
  try {
    await warehouseAccess(prisma, actor, id);
  } catch {
    notFound();
  }
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <Link
        href="/dashboard/shipping-only"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        <ArrowLeft size={16} />
        Ship With Us
      </Link>
      <WarehouseWorkspace
        id={id}
        accountCreated={query.account === 'created'}
      />
    </div>
  );
}
