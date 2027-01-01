import { deliverTrainingEmails } from '@/lib/training/delivery';
import { deliverTrainingWhatsApp } from '@/lib/training/whatsapp';
import { prisma } from '@/lib/prisma';
export const maxDuration = 60;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const [email, whatsapp] = await Promise.all([
    deliverTrainingEmails(),
    deliverTrainingWhatsApp(prisma),
  ]);
  return Response.json(
    { ...email, whatsapp },
    {
      headers: { 'Cache-Control': 'no-store' },
    },
  );
}
