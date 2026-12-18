import { prisma } from '@/lib/prisma';
import { warrantyCustomer } from '@/lib/warranty/server';
import { warrantyEvidence } from '@/lib/warranty/evidence';
export const maxDuration = 30;
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return warrantyEvidence(prisma, warrantyCustomer)(
    request,
    (await context.params).id,
  );
}
