import { getShippingOnlyCountries } from '@/lib/shipping/optionsServer';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    return Response.json(await getShippingOnlyCountries(), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return Response.json(
      {
        message:
          'Shipping destinations are temporarily unavailable. Please retry.',
      },
      { status: 503 },
    );
  }
}
