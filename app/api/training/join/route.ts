import { sameRequestOrigin } from '@/lib/security/local-origin.mjs';
import { registrationId } from '@/lib/training/tokens';
import { findRegistration, programme } from '@/lib/training/store';
import { validTrainingZoomUrl } from '@/lib/training/zoom-policy';
import { prisma } from '@/lib/prisma';
import { recordTrainingWhatsAppInteraction } from '@/lib/training/whatsapp-events';
export async function POST(request: Request) {
  const headers = {
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow',
  };
  if (
    !sameRequestOrigin(
      request.url,
      request.headers.get('origin'),
      process.env.NODE_ENV === 'development',
    )
  )
    return new Response('Invalid request origin.', { status: 403, headers });
  const raw = await request.text();
  if (raw.length > 2000)
    return new Response('Invalid request.', { status: 400, headers });
  const form = new URLSearchParams(raw);
  const token = form.get('token') || '';
  const id = registrationId(token);
  const row = id ? await findRegistration(id) : null;
  const settings = await programme();
  if (
    !row ||
    row.status !== 'REGISTERED' ||
    row.sessionStatus !== 'OPEN' ||
    Date.now() < row.startsAt.getTime() - 15 * 60000 ||
    Date.now() >= row.startsAt.getTime() + 3600000
  )
    return new Response(
      'Joining is not available for this session at the moment.',
      { status: 403, headers },
    );
  if (
    !settings?.zoomVerifiedAt ||
    !validTrainingZoomUrl(
      settings.zoomJoinUrl || '',
      settings.zoomMeetingId || '',
    )
  )
    return new Response(
      'The training room is temporarily unavailable. Please contact our team.',
      { status: 503, headers },
    );
  // A join click is recorded separately from attendance, never as proof of attendance.
  if (row.bookingKey)
    await prisma.$executeRaw`UPDATE training_rebookings SET joinedAt=COALESCE(joinedAt,NOW(3)),updatedAt=NOW(3) WHERE id=${row.bookingKey} AND registrationId=${row.id}`;
  else
    await prisma.$executeRaw`UPDATE training_registrations SET joinedAt=COALESCE(joinedAt,NOW(3)),updatedAt=NOW(3) WHERE id=${row.id}`;
  if (form.get('wa')) {
    try {
      await recordTrainingWhatsAppInteraction(
        prisma,
        token,
        form.get('wa')!,
        'ZOOM_CLICK',
      );
    } catch {
      console.error(
        'Training WhatsApp join interaction could not be recorded.',
      );
    }
  }
  return new Response(null, {
    status: 303,
    headers: { ...headers, Location: settings.zoomJoinUrl! },
  });
}
