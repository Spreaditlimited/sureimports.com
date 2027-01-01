import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { warehouseHandlers } from '@/lib/warehouse/handlers';
import { resolveWarehouseCustomer } from '@/lib/warehouse/customer';
import { dispatchWarehouseEmails } from '@/lib/warehouse/notifications';
type Context = { params: Promise<{ id: string }> };
export const dynamic = 'force-dynamic';
export async function GET(request: Request, ctx: Context) {
  return warehouseHandlers(prisma, resolveWarehouseCustomer).read(
    request,
    (await ctx.params).id,
  );
}
export async function POST(request: Request, ctx: Context) {
  const response = await warehouseHandlers(
    prisma,
    resolveWarehouseCustomer,
  ).mutate(request, (await ctx.params).id);
  if (response.ok) after(() => dispatchWarehouseEmails(prisma));
  return response;
}
