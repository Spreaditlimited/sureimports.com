import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ statusx: 'FAILED', message: 'Please return to your Pay Small Small order and complete payment from your wallet.' }, { status: 410 });
}
