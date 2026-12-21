import { prisma } from '@/lib/prisma';
import { shopUser } from '@/lib/shop/auth';
import { ensureShopReceipt, receiptDevices } from '@/lib/shop/receipts';
import { shopReceiptPdf } from '@/lib/shop/receipt-pdf';
import { DeviceError } from '@/lib/shop/device-policy';
export const runtime = 'nodejs';
export async function GET(
  request: Request,
  { params }: { params: Promise<{ saleId: string }> },
) {
  try {
    const user = await shopUser(request);
    const { saleId } = await params;
    const data = await ensureShopReceipt(prisma, saleId, user.pidUser);
    const pdf = shopReceiptPdf(data, await receiptDevices(prisma, data));
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${data.number}.pdf"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    const status = (error as { status?: number }).status || 503;
    return Response.json(
      {
        message:
          error instanceof DeviceError || status === 401
            ? (error as Error).message
            : 'Receipt unavailable. Please contact our team.',
      },
      { status, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
