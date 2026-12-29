import { deliverTrainingEmails } from '@/lib/training/delivery';
export const maxDuration = 60;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  return Response.json(await deliverTrainingEmails(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
