import { registrationId, publicUrl } from '@/lib/training/tokens';
import { findRegistration } from '@/lib/training/store';
import { calendarInvite } from '@/lib/training/policy';
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token') || '';
  const id = registrationId(token);
  const row = id ? await findRegistration(id) : null;
  if (
    !row ||
    row.sessionStatus !== 'OPEN' ||
    row.status === 'CANCELLED' ||
    Date.now() > row.startsAt.getTime() + 7 * 86400000
  )
    return new Response('Registration unavailable.', { status: 404 });
  return new Response(
    calendarInvite(
      row.bookingKey ? `${row.id}-${row.bookingKey}` : row.id,
      row.startsAt,
      publicUrl(`/register/booking?token=${encodeURIComponent(token)}`),
    ),
    {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition':
          'attachment; filename="Sure-Imports-Training.ics"',
        'Cache-Control': 'private, no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    },
  );
}
