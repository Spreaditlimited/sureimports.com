import { currentUser } from '@/lib/auth/current-user';
import { applyTrainingReward } from '@/lib/training/rewards';
export async function POST(request: Request) {
  const user = await currentUser();
  if (!user)
    return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
  try {
    const body = await request.json();
    const code = String(body.code || '')
        .trim()
        .toUpperCase(),
      pidOrder = String(body.pidOrder || '');
    if (pidOrder.length > 191) throw Error('Invalid order.');
    await applyTrainingReward(user.pidUser, pidOrder, code);
    return Response.json(
      {
        ok: true,
        message:
          'Your purchasing fee is now 7.5% instead of 10%. Your order total has been updated.',
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
