import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  recordWhatsAppEvents,
  validWhatsAppSignature,
} from '@/lib/training/whatsapp-events';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');
  const verifyToken =
    process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN ||
    process.env.N8N_WHATSAPP_WEBHOOK_TOKEN;

  if (mode === 'subscribe' && token && token === verifyToken) {
    return new NextResponse(challenge ?? '', { status: 200 });
  }

  return new NextResponse('Forbidden', { status: 403 });
}

export async function POST(req: NextRequest) {
  if (!process.env.WHATSAPP_APP_SECRET)
    return NextResponse.json(
      { error: 'Webhook not configured.' },
      { status: 503 },
    );
  if (Number(req.headers.get('content-length') || 0) > 1000000)
    return new NextResponse(null, { status: 413 });
  const raw = await req.text();
  if (raw.length > 1000000) return new NextResponse(null, { status: 413 });
  if (
    !validWhatsAppSignature(
      raw,
      req.headers.get('x-hub-signature-256'),
      process.env.WHATSAPP_APP_SECRET,
    )
  )
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 403 });
  try {
    const body = JSON.parse(raw);
    await recordWhatsAppEvents(
      prisma,
      body,
      process.env.WHATSAPP_PHONE_NUMBER_ID || '1173116285878673',
    );
    return NextResponse.json({ received: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Webhook update could not be recorded.' },
      { status: 503 },
    );
  }
}
