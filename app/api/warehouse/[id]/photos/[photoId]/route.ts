import { prisma } from '@/lib/prisma';
import { warehouseHandlers } from '@/lib/warehouse/handlers';
import { resolveWarehouseCustomer } from '@/lib/warehouse/customer';
export const dynamic = 'force-dynamic';
export async function GET(
  request: Request,
  ctx: { params: Promise<{ id: string; photoId: string }> },
) {
  const { id, photoId } = await ctx.params;
  return warehouseHandlers(prisma, resolveWarehouseCustomer).image(
    request,
    id,
    photoId,
  );
}
