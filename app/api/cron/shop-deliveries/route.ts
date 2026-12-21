import { prisma } from '@/lib/prisma';
import { processShopFezJobs } from '@/lib/fez/shop-worker';
export const maxDuration = 60;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  return Response.json(await processShopFezJobs(prisma), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
