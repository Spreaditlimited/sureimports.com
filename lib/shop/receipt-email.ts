import type { PrismaClient } from '@prisma/client';
import sendEmail from '@/lib/email/config/sendEmail';
import {
  ensureShopReceipt,
  receiptDevices,
  type ReceiptData,
} from './receipts';
import { shopReceiptPdf } from './receipt-pdf';
export async function queueShopReceipt(db: PrismaClient, saleId: string) {
  const data = await ensureShopReceipt(db, saleId);
  await db.$executeRaw`UPDATE shop_order_receipts SET emailRequestedAt=COALESCE(emailRequestedAt,NOW(3)) WHERE id=${data.number}`;
  return deliverShopReceipt(db, data);
}
export async function deliverShopReceipt(db: PrismaClient, data: ReceiptData) {
  const claimed =
    await db.$executeRaw`UPDATE shop_order_receipts SET emailLeaseUntil=DATE_ADD(NOW(3),INTERVAL 5 MINUTE),emailAttempts=emailAttempts+1 WHERE id=${data.number} AND emailSentAt IS NULL AND emailRequestedAt IS NOT NULL AND (emailNextAttemptAt IS NULL OR emailNextAttemptAt<=NOW(3)) AND (emailLeaseUntil IS NULL OR emailLeaseUntil<NOW(3))`;
  if (!claimed) {
    const [row] = await db.$queryRaw<
      Array<{ emailSentAt: Date | null }>
    >`SELECT emailSentAt FROM shop_order_receipts WHERE id=${data.number}`;
    return Boolean(row?.emailSentAt);
  }
  try {
    if (!data.email) throw Error('Receipt email address unavailable');
    const content = shopReceiptPdf(data, await receiptDevices(db, data));
    await sendEmail(
      data.email,
      'Your Sure Imports purchase receipt',
      `<p>Thank you for your purchase. Your paid shop receipt is attached.</p><p>You can download it again from <a href="https://www.sureimports.com/dashboard/orders">your order history</a>.</p>`,
      [
        {
          filename: `${data.number}.pdf`,
          content,
          contentType: 'application/pdf',
        },
      ],
    );
    await db.$executeRaw`UPDATE shop_order_receipts SET emailSentAt=NOW(3),emailLeaseUntil=NULL,emailNextAttemptAt=NULL WHERE id=${data.number}`;
    return true;
  } catch (error) {
    await db.$executeRaw`UPDATE shop_order_receipts SET emailLeaseUntil=NULL,emailNextAttemptAt=DATE_ADD(NOW(3),INTERVAL 30 MINUTE) WHERE id=${data.number}`;
    throw error;
  }
}
export async function retryShopReceipts(db: PrismaClient) {
  // Recover new purchases even if their initial post-payment task crashed before queuing.
  // Activation time prevents a bulk email to historical customers.
  const missing = await db.$queryRaw<
    Array<{ pidStore: string }>
  >`SELECT MIN(s.pidStore) pidStore FROM store_sales s JOIN shop_receipt_activation a ON a.id=1 LEFT JOIN shop_order_receipts r ON r.orderKey=COALESCE(NULLIF(s.ext1,''),s.pidStore) WHERE s.createdAt>=a.activatedAt AND s.status IN ('PAID','PROCESSING','SHIPPED','DELIVERED','COMPLETED') AND r.id IS NULL GROUP BY COALESCE(NULLIF(s.ext1,''),s.pidStore) ORDER BY MIN(s.createdAt) LIMIT 12`;
  await Promise.allSettled(
    missing.map((sale) => queueShopReceipt(db, sale.pidStore)),
  );
  const rows = await db.$queryRaw<
    Array<{ payload: ReceiptData | string }>
  >`SELECT payload FROM shop_order_receipts WHERE emailSentAt IS NULL AND emailRequestedAt IS NOT NULL AND (emailNextAttemptAt IS NULL OR emailNextAttemptAt<=NOW(3)) AND (emailLeaseUntil IS NULL OR emailLeaseUntil<NOW(3)) ORDER BY emailRequestedAt LIMIT 12`;
  const results = await Promise.allSettled(
    rows.map((row) =>
      deliverShopReceipt(
        db,
        typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
      ),
    ),
  );
  return {
    checked: rows.length,
    failed: results.filter((r) => r.status === 'rejected').length,
  };
}
