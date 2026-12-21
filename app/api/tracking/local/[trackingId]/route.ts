import { prisma } from '@/lib/prisma';
import { localTrackingSummary } from '@/lib/fez/public-tracking';
export const dynamic = 'force-dynamic';
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};
export async function GET(
  _: Request,
  { params }: { params: Promise<{ trackingId: string }> },
) {
  const { trackingId } = await params;
  const id = trackingId.trim();
  if (!/^[A-Za-z0-9-]{6,60}$/.test(id))
    return Response.json(
      { message: 'Enter a valid Fez tracking number.' },
      { status: 400, headers },
    );
  if (process.env.FEZ_DELIVERIES_ENABLED !== '1')
    return Response.json(
      { message: 'Local delivery tracking is temporarily unavailable.' },
      { status: 503, headers },
    );
  try {
    const [row] = await prisma.$queryRaw<
      Array<{
        trackingId: string;
        providerStatus: string | null;
        lastCheckedAt: Date | null;
        updatedAt: Date;
      }>
    >`SELECT trackingId,providerStatus,lastCheckedAt,updatedAt FROM shop_fez_jobs WHERE trackingId=${id} AND status='BOOKED' LIMIT 1`;
    if (!row)
      return Response.json(
        {
          message:
            'No Sure Imports local delivery was found. Check the Fez tracking number provided to you.',
        },
        { status: 404, headers },
      );
    return Response.json(
      { statusx: 'SUCCESS', data: localTrackingSummary(row) },
      { headers },
    );
  } catch {
    return Response.json(
      {
        message:
          'We could not retrieve this delivery. Please try again shortly.',
      },
      { status: 503, headers },
    );
  }
}
