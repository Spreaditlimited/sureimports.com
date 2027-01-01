import { prisma } from '@/lib/prisma';
import { expireUnusedShippingRequests } from '@/lib/shipping/retention';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ message: 'Unauthorized.' }, { status: 401 });
  try {
    const result = await expireUnusedShippingRequests(prisma);
    return Response.json(result, {
      status: result.failed ? 503 : 200,
      headers: { 'cache-control': 'no-store' },
    });
  } catch {
    console.error('Shipping-only retention could not complete.');
    return Response.json(
      { message: 'Shipping request cleanup is temporarily unavailable.' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
