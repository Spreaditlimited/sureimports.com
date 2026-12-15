import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/app/utils/jwt';
import { createPrismaClient } from '@/lib/prisma';

const prisma = createPrismaClient();

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;

  if (!token) {
    return NextResponse.json({ user: null });
  }

  const userData = verifyToken(token);
  if (!userData) {
    return NextResponse.json({ user: null });
  }

  const pidUser = String((userData as any)?.pidUser || '').trim();
  if (!pidUser) return NextResponse.json({ user: userData });

  const rows = (await prisma.$queryRawUnsafe(
    `SELECT businessName FROM users WHERE pidUser = ? LIMIT 1`,
    pidUser,
  )) as Array<{ businessName: string | null }>;
  const businessName = rows[0]?.businessName || null;

  return NextResponse.json({
    user: {
      ...(userData as any),
      businessName,
    },
  });
}
