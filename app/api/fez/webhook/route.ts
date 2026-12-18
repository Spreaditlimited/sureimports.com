import { after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { receiveFezWebhook } from '@/lib/fez/webhook';
import { processFezInbox } from '@/lib/fez/worker';
export const maxDuration = 30;
export async function POST(request: Request) {
  const response = await receiveFezWebhook(prisma, request);
  if (response.ok)
    after(async () => {
      try {
        await processFezInbox(prisma);
      } catch {
        console.error('Fez callback retained for reconciliation.');
      }
    });
  return response;
}
