import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { currentUser } from '@/lib/auth/current-user';
import { prisma } from '@/lib/prisma';
import { shopOrigin } from '@/lib/shop/auth';
import { ShopError } from '@/lib/shop/policy';
import { sendMail } from '@/lib/mail';

const inputSchema = z.object({
  version: z.number().int().positive(),
  decision: z.enum(['APPROVE_AND_REQUEST_INVOICE', 'REQUEST_CHANGES']),
  note: z.string().trim().max(1000).optional(),
});

export async function POST(request: NextRequest, context: { params: Promise<{id: string}> }) {
  try {
    shopOrigin(request);
    const user = await currentUser();
    if (!user) return NextResponse.json({ message: 'Sign in to respond to this quote.' }, { status: 401 });
    const { id } = await context.params;
    const input = inputSchema.parse(await request.json());
    const result = await prisma.$transaction(async tx => {
      const rows = await tx.$queryRaw<Array<{pidUser:string;requestNumber:string;status:string;currentQuoteVersion:number}>>`
        SELECT pidUser,requestNumber,status,currentQuoteVersion FROM wholesale_carton_requests WHERE id=${id} FOR UPDATE`;
      const row = rows[0];
      if (!row || row.pidUser !== user.pidUser) return 'NOT_FOUND';
      if (row.status !== 'QUOTE_SENT' || row.currentQuoteVersion !== input.version) return 'STALE';
      const quotes = await tx.$queryRaw<Array<{status:string}>>`
        SELECT status FROM wholesale_carton_quotes WHERE requestId=${id} AND version=${input.version} FOR UPDATE`;
      if (quotes[0]?.status !== 'SENT') return 'STALE';
      const approved = input.decision === 'APPROVE_AND_REQUEST_INVOICE';
      await tx.$executeRaw`UPDATE wholesale_carton_quotes SET status=${approved ? 'ACCEPTED' : 'CHANGES_REQUESTED'},
        acceptedAt=${approved ? new Date() : null} WHERE requestId=${id} AND version=${input.version}`;
      await tx.$executeRaw`UPDATE wholesale_carton_requests SET status=${approved ? 'INVOICE_REQUESTED' : 'CHANGES_REQUESTED'},
        acceptedQuoteVersion=${approved ? input.version : null},updatedAt=NOW(3) WHERE id=${id}`;
      await tx.$executeRaw`INSERT INTO wholesale_carton_events (id,requestId,actorType,actorId,eventType,detail)
        VALUES (${randomUUID()},${id},'CUSTOMER',${user.pidUser},${approved ? 'INVOICE_REQUESTED' : 'CHANGES_REQUESTED'},
          ${JSON.stringify({ version: input.version, note: input.note || '' })})`;
      return row.requestNumber;
    });
    if (result === 'NOT_FOUND') return NextResponse.json({ message: 'Request not found.' }, { status: 404 });
    if (result === 'STALE') return NextResponse.json({ message: 'This quote has changed. Reload to review the latest version.' }, { status: 409 });
    try {
      await sendMail({ to: process.env.NOTIFICATIONS_ADMIN_EMAIL || 'hello@sureimports.com', name: 'Sure Imports',
        subject: `${result}: ${input.decision === 'APPROVE_AND_REQUEST_INVOICE' ? 'customer requested invoice' : 'customer requested changes'}`,
        body: `<p>A customer responded to wholesale quote version ${input.version}. Review the request in admin.</p>`,
        buttonTitle: 'Open request', buttonLink: `https://admin.sureimports.com/dashboard/store/wholesale/requests/${id}` });
    } catch (error) { console.error('Wholesale decision email failed', { id, error }); }
    return NextResponse.json({ status: input.decision === 'APPROVE_AND_REQUEST_INVOICE' ? 'INVOICE_REQUESTED' : 'CHANGES_REQUESTED' });
  } catch (error) {
    if (error instanceof ShopError) return NextResponse.json({ message: error.message }, { status: error.status });
    if (error instanceof z.ZodError) return NextResponse.json({ message: 'Check the quote version and response.' }, { status: 400 });
    console.error('Wholesale decision failed', error);
    return NextResponse.json({ message: 'Could not save your response.' }, { status: 503 });
  }
}
