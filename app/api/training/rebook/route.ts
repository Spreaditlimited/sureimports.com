import { sameRequestOrigin } from '@/lib/security/local-origin.mjs';
import { currentUser } from '@/lib/auth/current-user';
import { registrationId } from '@/lib/training/tokens';
import { reserveNextTraining } from '@/lib/training/rebooking';
import { prisma } from '@/lib/prisma';
export async function POST(request: Request) {
  const headers = {
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
  };
  if (
    !sameRequestOrigin(
      request.url,
      request.headers.get('origin'),
      process.env.NODE_ENV === 'development',
    )
  )
    return Response.json(
      { error: 'Invalid request origin.' },
      { status: 403, headers },
    );
  const raw = await request.text();
  if (raw.length > 2000)
    return Response.json(
      { error: 'Invalid request.' },
      { status: 400, headers },
    );
  try {
    const body = JSON.parse(raw);
    let id: string | null = null;
    if (typeof body.token === 'string' && body.token)
      id = registrationId(body.token);
    else {
      const user = await currentUser();
      const [row] = user
        ? await prisma.$queryRaw<
            Array<{ id: string }>
          >`SELECT id FROM training_registrations WHERE pidUser=${user.pidUser} AND programmeId='china-import-training' LIMIT 1`
        : [];
      id = row?.id || null;
    }
    if (!id)
      return Response.json(
        { error: 'Sign in or open your emailed joining-details link.' },
        { status: 401, headers },
      );
    if (typeof body.previousStartsAt !== 'string')
      throw Error('Please refresh your training details.');
    const result = await reserveNextTraining({
      id,
      previousStartsAt: body.previousStartsAt,
      consent: body.consent === true,
      source:
        typeof body.token === 'string' && body.token
          ? 'JOINING_LINK'
          : 'DASHBOARD',
    });
    return Response.json(
      {
        ok: true,
        startsAt: result.startsAt.toISOString(),
        alreadyReserved: result.alreadyReserved,
      },
      { headers },
    );
  } catch (error) {
    const message =
      error instanceof Error && !('code' in error)
        ? error.message
        : 'Your place could not be reserved. Please try again.';
    return Response.json({ error: message }, { status: 400, headers });
  }
}
