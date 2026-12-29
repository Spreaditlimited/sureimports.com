import { timingSafeEqual } from 'node:crypto';
import { provisionTrainingRoom } from '@/lib/training/zoom';
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'production')
    return Response.json(
      { error: 'Live Zoom room setup is disabled in the local preview.' },
      { status: 409 },
    );
  const secret = process.env.TRAINING_ADMIN_SECRET;
  const supplied =
    request.headers.get('authorization')?.replace(/^Bearer /, '') || '';
  const expected = Buffer.from(secret || ''),
    actual = Buffer.from(supplied);
  if (
    !secret ||
    secret.length < 32 ||
    actual.length !== expected.length ||
    !timingSafeEqual(expected, actual)
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const body = await request.text();
  if (body.length > 512)
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  try {
    const input = JSON.parse(body);
    return Response.json(
      await provisionTrainingRoom(input.meetingId || undefined),
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return Response.json(
      {
        error:
          (error as Error).message ===
          'ROOM_ALREADY_CONFIGURED_OR_REQUIRES_REVIEW'
            ? 'The room is already configured or requires review. Verify its existing meeting ID instead of creating another.'
            : 'Room setup was not completed. Review the existing Zoom meetings before retrying; a room may already have been created.',
      },
      { status: 409 },
    );
  }
}
