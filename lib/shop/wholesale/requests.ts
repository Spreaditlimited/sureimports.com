import 'server-only';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export type CustomerLine = {
  offerId: string; model: string; ramStorage: string; color: string;
  quantity: number; unitNgn: number | null; totalNgn: number | null;
};

export type RequestRow = {
  id: string; requestNumber: string; pidUser: string; customerName: string;
  customerEmail: string; whatsappNumber: string; selections: string | CustomerLine[];
  indicativePhoneTotalNgn: Prisma.Decimal | number | null;
  status: string; currentQuoteVersion: number; acceptedQuoteVersion: number | null;
  invoiceId: string | null; createdAt: Date; updatedAt: Date;
};

export type QuoteRow = {
  id: string; requestId: string; version: number; customerLines: string | CustomerLine[];
  phoneTotalNgn: Prisma.Decimal | number; deliveryNgn: Prisma.Decimal | number;
  grandTotalNgn: Prisma.Decimal | number; note: string | null; status: string;
  sentAt: Date | null; acceptedAt: Date | null; createdAt: Date;
};

export function parseLines(value: string | CustomerLine[]): CustomerLine[] {
  return typeof value === 'string' ? JSON.parse(value) as CustomerLine[] : value;
}

export function customerRequest(row: RequestRow, quotes: QuoteRow[] = []) {
  return {
    id: row.id,
    requestNumber: row.requestNumber,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    whatsappNumber: row.whatsappNumber,
    lines: parseLines(row.selections),
    indicativePhoneTotalNgn: row.indicativePhoneTotalNgn == null ? null : Number(row.indicativePhoneTotalNgn),
    status: row.status,
    currentQuoteVersion: row.currentQuoteVersion,
    acceptedQuoteVersion: row.acceptedQuoteVersion,
    invoiceId: row.invoiceId,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    quotes: quotes.filter(quote => quote.status !== 'DRAFT').map(quote => ({
      version: quote.version,
      lines: parseLines(quote.customerLines),
      phoneTotalNgn: Number(quote.phoneTotalNgn),
      deliveryNgn: Number(quote.deliveryNgn),
      grandTotalNgn: Number(quote.grandTotalNgn),
      note: quote.note,
      status: quote.status,
      sentAt: quote.sentAt,
      acceptedAt: quote.acceptedAt,
    })),
  };
}

export async function customerRequests(pidUser: string) {
  const rows = await prisma.$queryRaw<RequestRow[]>`
    SELECT id,requestNumber,pidUser,customerName,customerEmail,whatsappNumber,selections,
      indicativePhoneTotalNgn,status,currentQuoteVersion,acceptedQuoteVersion,invoiceId,createdAt,updatedAt
    FROM wholesale_carton_requests WHERE pidUser=${pidUser} ORDER BY createdAt DESC`;
  const ids = rows.map(row => row.id);
  const quotes = ids.length ? await prisma.$queryRaw<QuoteRow[]>(Prisma.sql`
    SELECT id,requestId,version,customerLines,phoneTotalNgn,deliveryNgn,grandTotalNgn,
      note,status,sentAt,acceptedAt,createdAt
    FROM wholesale_carton_quotes WHERE requestId IN (${Prisma.join(ids)}) ORDER BY version DESC`) : [];
  return rows.map(row => customerRequest(row, quotes.filter(quote => quote.requestId === row.id)));
}
