import { ZodError } from 'zod';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth/current-user';
import { sameRequestOrigin } from '@/lib/security/local-origin.mjs';
import { GroupBuyError } from './policy';
export async function groupUser(request: Request) {
  if (
    !sameRequestOrigin(
      request.url,
      request.headers.get('origin'),
      process.env.NODE_ENV === 'development',
    )
  )
    throw new GroupBuyError('Please reload the page and try again.', 403);
  const user = await currentUser();
  if (!user) throw new GroupBuyError('Please sign in to continue.', 401);
  const account = await prisma.users.findUnique({
    where: { pidUser: user.pidUser },
    select: { userStatus: true, userCid: true },
  });
  if (account?.userStatus !== 'AL1' || account.userCid !== 'VERIFIED')
    throw new GroupBuyError(
      'Please activate your account before using Group Buy.',
      403,
    );
  return user;
}
export function failure(error: unknown) {
  if (error instanceof GroupBuyError)
    return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof ZodError)
    return Response.json(
      { error: error.issues[0]?.message || 'Check the form fields.' },
      { status: 400 },
    );
  if (error instanceof SyntaxError)
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  console.error('Group Buy request failed', {
    code: (error as any)?.code || 'UNKNOWN',
  });
  return Response.json(
    {
      error:
        'We could not complete this check. Please try again with the same payment reference if you have already paid.',
    },
    { status: 503 },
  );
}
