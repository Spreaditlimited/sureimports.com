import { prisma } from '@/lib/prisma';
import { warrantyCustomer } from '@/lib/warranty/server';
import { videoEndpoints } from '@/lib/warranty/video';
export const maxDuration = 30;
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return videoEndpoints(prisma, warrantyCustomer)(
    request,
    (await context.params).id,
  );
}
