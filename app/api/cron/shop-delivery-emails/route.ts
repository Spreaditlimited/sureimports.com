import { prisma } from '@/lib/prisma';
import { deliverDeliveryNotifications } from '@/lib/fez/delivery-notifications';
export const maxDuration = 60;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  return Response.json(await deliverDeliveryNotifications(prisma), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
