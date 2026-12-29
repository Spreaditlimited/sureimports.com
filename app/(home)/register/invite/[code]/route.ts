import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { invitationsEnabled } from '@/lib/training/invitations';
import {
  INVITE_COOKIE,
  inviteCookie,
  inviteFromCookie,
} from '@/lib/training/invitation-policy';
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const response = NextResponse.redirect(
    new URL('/register', request.url),
    303,
  );
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Referrer-Policy', 'no-referrer');
  if (
    !/^[a-f0-9]{24}$/.test(code) ||
    inviteFromCookie(request.cookies.get(INVITE_COOKIE)?.value) ||
    !(await invitationsEnabled())
  )
    return response;
  const [row] = await prisma.$queryRaw<
    Array<{ code: string }>
  >`SELECT p.code FROM training_invite_profiles p JOIN training_registrations r ON r.id=p.registrationId JOIN users u ON u.pidUser=r.pidUser WHERE p.code=${code} AND p.hidden=FALSE AND r.status<>'CANCELLED' AND u.userStatus='AL1'`;
  if (row)
    response.cookies.set(INVITE_COOKIE, inviteCookie(code), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 86400,
      path: '/',
    });
  return response;
}
