import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';
import { cookies } from 'next/headers';

async function getUser() {
  const cookieStore = await cookies();
  const token = (await cookieStore).get('token')?.value;

  if (!token) {
    // Token is invalid, log out the user
    const response = NextResponse.json(
      { message: 'Invalid token' },
      { status: 401 },
    );
    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      expires: new Date(0),
      sameSite: 'strict',
    });
    return response;
  }

  try {
    const payload = verifyToken(token);
    if (
      !payload ||
      typeof payload !== 'object' ||
      !('pidUser' in payload) ||
      typeof payload.pidUser !== 'string'
    ) {
      // Token is invalid, log out the user
      const response = NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 },
      );
      response.cookies.set('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires: new Date(0),
        sameSite: 'strict',
      });
      return response;
    }

    // businessName is a legacy column outside the generated Prisma model.
    // Fetch only public account fields in one parameterized query, rather
    // than loading the full account and issuing a second database round trip.
    const [user] = await prisma.$queryRaw<
      Array<{
        pidUser: string;
        userEmail: string;
        userFirstname: string | null;
        userLastname: string | null;
        businessName: string | null;
        userPhone: string | null;
        phone: string | null;
        userImage: string | null;
      }>
    >`SELECT pidUser, userEmail, userFirstname, userLastname, businessName,
             userPhone, phone, userImage FROM users WHERE pidUser = ${payload.pidUser} LIMIT 1`;
    if (!user) {
      // Token is invalid, log out the user
      const response = NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 },
      );
      response.cookies.set('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires: new Date(0),
        sameSite: 'strict',
      });
      return response;
    }

    return NextResponse.json({
      user: {
        pidUser: user.pidUser,
        userEmail: user.userEmail,
        userFirstname: user.userFirstname,
        userLastname: user.userLastname,
        businessName: user.businessName || null,
        userPhone: user.userPhone,
        phone: user.phone,
        userImage: user.userImage,
      },
    });
  } catch (error) {
    // A database outage must not destroy an otherwise valid session.
    console.error('Unable to load account profile');
    return NextResponse.json(
      { message: 'Account temporarily unavailable. Please try again.' },
      { status: 503 },
    );
  }
}

export async function GET() {
  const response = await getUser();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
