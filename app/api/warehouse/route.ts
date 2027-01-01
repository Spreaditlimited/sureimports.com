import { prisma } from '@/lib/prisma';
import { warehouseHandlers } from '@/lib/warehouse/handlers';
import { resolveWarehouseCustomer } from '@/lib/warehouse/customer';
export const dynamic = 'force-dynamic';
export const GET = (request: Request) =>
  warehouseHandlers(prisma, resolveWarehouseCustomer).list(request);

export const POST = (request: Request) =>
  warehouseHandlers(prisma, resolveWarehouseCustomer).initialize(request);
