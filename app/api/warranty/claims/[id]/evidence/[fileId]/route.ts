import { prisma } from '@/lib/prisma';
import { warrantyCustomer } from '@/lib/warranty/server';
import { warrantyEvidence } from '@/lib/warranty/evidence';
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string; fileId: string }> },
) {
  const { id, fileId } = await context.params;
  return warrantyEvidence(prisma, warrantyCustomer)(request, id, fileId);
}
