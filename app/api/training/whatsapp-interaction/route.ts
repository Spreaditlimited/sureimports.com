import { sameRequestOrigin } from '@/lib/security/local-origin.mjs';
import { prisma } from '@/lib/prisma';
import { recordTrainingWhatsAppInteraction } from '@/lib/training/whatsapp-events';
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  if (
    !sameRequestOrigin(
      request.url,
      request.headers.get('origin'),
      process.env.NODE_ENV === 'development',
    )
  )
    return new Response(null, { status: 403, headers });
  const raw = await request.text();
  if (raw.length > 2000) return new Response(null, { status: 400, headers });
  try {
    const body = JSON.parse(raw);
    if (typeof body.token !== 'string' || typeof body.noticeId !== 'string')
      return new Response(null, { status: 400, headers });
    const recorded = await recordTrainingWhatsAppInteraction(
      prisma,
      body.token,
      body.noticeId,
      'PAGE_OPEN',
    );
    return Response.json(
      { recorded },
      { headers, status: recorded ? 200 : 404 },
    );
  } catch {
    return new Response(null, { status: 400, headers });
  }
}
