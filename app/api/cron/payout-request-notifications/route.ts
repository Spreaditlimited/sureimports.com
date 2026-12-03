import { prisma } from '@/lib/prisma';
import { deliverPayoutRequestNotifications } from '@/lib/payoutRequestNotifications';

export const maxDuration = 120;

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    return Response.json(await deliverPayoutRequestNotifications(prisma));
  } catch {
    return Response.json({ error: 'Payout notification delivery requires retry.' }, { status: 503 });
  }
}
