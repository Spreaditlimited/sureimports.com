import { trainingPromotionEmail } from '@/lib/training/promotion-email';
import { nextSaturday } from '@/lib/training/policy';
export async function GET() {
  if (process.env.NODE_ENV !== 'development')
    return new Response('Not found', { status: 404 });
  const email = trainingPromotionEmail({
    startsAt: nextSaturday(),
    unsubscribeUrl: '{{ unsubscribe }}',
  });
  return new Response(email.html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
