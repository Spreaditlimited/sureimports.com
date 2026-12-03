import { NextResponse } from 'next/server';
import { shopUser, shopFailure } from '@/lib/shop/auth';
import { cancelWalletPayout } from '@/lib/walletPayouts';
import { WalletFundsError } from '@/lib/walletReservations';

export async function POST(request: Request) {
  try {
    const user = await shopUser(request, true);
    const body = await request.json();
    if (typeof body.pidPayout !== 'string') return NextResponse.json({ message: 'Select a withdrawal.' }, { status: 422 });
    return NextResponse.json({ statusx: 'SUCCESS', data: await cancelWalletPayout(body.pidPayout, user.pidUser) });
  } catch (error) {
    if (error instanceof WalletFundsError) return NextResponse.json({ message: error.message }, { status: error.status });
    return shopFailure(error);
  }
}
