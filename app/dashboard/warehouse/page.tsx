import WarehouseBoard from '@/components/warehouse/WarehouseBoard';
import { resolveWarehouseCustomer } from '@/lib/warehouse/customer';
import { warehouseOrigin, initializeWarehouse } from '@/lib/warehouse/store';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import type { WarehouseKind } from '@/lib/warehouse/policy';
export const dynamic = 'force-dynamic';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.originKind) query.set('originKind', params.originKind);
  if (params.originId) query.set('originId', params.originId);
  const returnTo = '/dashboard/warehouse' + (query.size ? `?${query}` : '');
  let actor;
  try {
    actor = await resolveWarehouseCustomer();
  } catch {
    redirect(`/auth/login?next=${encodeURIComponent(returnTo)}`);
  }
  if (params.originId && params.originKind) {
    const kind = params.originKind as WarehouseKind;
    const origin = await warehouseOrigin(prisma, kind, params.originId);
    if (origin.pidUser !== actor.id) redirect('/dashboard/warehouse');
    const [row] = await prisma.$queryRaw<
      Array<{ id: string }>
    >`SELECT id FROM warehouse_workspaces WHERE originKind=${kind} AND originId=${params.originId} AND pidUser=${actor.id}`;
    if (!row && kind === 'SHIPPING_ONLY') {
      const created = await initializeWarehouse(
        prisma,
        actor,
        kind,
        params.originId,
      );
      redirect('/dashboard/warehouse/' + encodeURIComponent(created.id));
    }
    if (row) redirect('/dashboard/warehouse/' + encodeURIComponent(row.id));
  }
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
      <WarehouseBoard />
    </div>
  );
}
