import { releaseDueCommissions } from '@/lib/affiliate/automaticRelease';
import { deliverCommissionDueNotices } from '@/lib/affiliate/releaseNotifications';
import { prisma } from '@/lib/prisma';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const release = await releaseDueCommissions();
    const notifications = await deliverCommissionDueNotices(prisma);
    return Response.json(
      { release, notifications },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return Response.json(
      { error: 'Automatic commission processing requires retry.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
