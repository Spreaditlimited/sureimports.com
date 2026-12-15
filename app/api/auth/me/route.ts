import { NextResponse } from 'next/server';
import { createPrismaClient } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';
import { cookies } from 'next/headers';

const prisma = createPrismaClient();

async function getBusinessName(pidUser: string) {
  const rows = (await prisma.$queryRawUnsafe(
    `SELECT businessName FROM users WHERE pidUser = ? LIMIT 1`,
    pidUser,
  )) as Array<{ businessName: string | null }>;
  return rows[0]?.businessName || null;
}

export async function GET() {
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
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const payload = verifyToken(token);
    if (!payload || typeof payload !== 'object' || !('pidUser' in payload)) {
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

      //return NextResponse.json({ message: "Invalid token" }, { status: 401 })
    }

    const user = await prisma.users.findUnique({
      where: { pidUser: payload.pidUser as string },
    });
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
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const businessName = await getBusinessName(user.pidUser);
    return NextResponse.json({
      user: {
        pidUser: user.pidUser,
        userEmail: user.userEmail,
        userFirstname: user.userFirstname,
        userLastname: user.userLastname,
        businessName,
        userPhone: user.userPhone,
        phone: user.phone,
        userImage: user.userImage,
      },
    });
  } catch (error) {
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
    console.error('Auth error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 },
    );
  }
}
