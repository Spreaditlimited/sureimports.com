import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth/current-user';
import { GET as getWalletCustomer } from '@/app/api/paystack/get-customer/[email]/route';

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ statusx: 'FAILED', message: 'Please sign in to view your wallet.' }, { status: 401 });
  return getWalletCustomer(request, { params: Promise.resolve({ email: user.userEmail }) });
}
