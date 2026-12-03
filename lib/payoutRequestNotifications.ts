import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import nodemailer from 'nodemailer';
import transporter from '@/lib/email/config/nodemailerConfig';
import mailTemplate, { escapeEmailText } from '@/lib/email/temp/mailTemplate2';
import { payoutNetMinor, payoutServiceCharge } from './walletPayouts';

type Notice = { pidPayout: string; attempts: number };
type Mail = { to: string; subject: string; html: string; text: string; messageId: string };
type Delivery = (mail: Mail) => Promise<void>;

const reviewUrl = 'https://admin.sureimports.com/dashboard/payout-requests/requests';
const currency = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);

export function payoutRequestMail(input: {
  pidPayout: string; amount: number; reference: string | null; status: string | null;
  createdAt: Date | null; name: string; email: string;
}) {
  const fee = payoutServiceCharge(input.amount);
  const net = payoutNetMinor(input.amount) / 100;
  const subject = `New payout request: ${currency(input.amount)} (${input.pidPayout})`;
  const details = [
    ['Customer', input.name], ['Customer email', input.email],
    ['Requested amount', currency(input.amount)], ['Service charge', currency(fee)],
    ['Net bank payout', currency(net)], ['Request ID', input.pidPayout],
    ['Reference', input.reference || input.pidPayout], ['Current status', input.status || 'pending'],
    ['Requested at (UTC)', input.createdAt?.toISOString() || 'Unavailable'],
  ];
  const text = `A customer submitted a new wallet payout request.\n\n${details.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\nReview it in the admin dashboard: ${reviewUrl}\n\nThe requested amount is reserved in the wallet. This email does not approve or send the payout.`;
  const body = `<p>A customer submitted a new wallet payout request.</p><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%">${details.map(([label, value]) => `<tr><td style="padding:6px 12px 6px 0;vertical-align:top"><strong>${escapeEmailText(label)}</strong></td><td style="padding:6px 0;vertical-align:top">${escapeEmailText(value)}</td></tr>`).join('')}</table>`;
  return { subject, text, html: mailTemplate({ zTitle: subject, zBodyTitle: 'New payout request', zLabel: 'PAYOUT REVIEW', zBody1: body, zBody2: 'The requested amount is reserved in the wallet. This email does not approve or send the payout.', zButtonTitle: 'Review payout requests', zButtonLink: reviewUrl }) };
}

async function smtpDelivery(mail: Mail) {
  // Use the existing account and shared email design, with bounded delivery time.
  const smtp = nodemailer.createTransport({ ...transporter.options, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
  try { await smtp.sendMail({ from: `"Sure Imports" <${process.env.SMTP_EMAIL}>`, ...mail }); }
  finally { smtp.close(); }
}

/** Durable, leased delivery. SMTP is at least once; per-recipient receipts avoid routine duplicates. */
export async function deliverPayoutRequestNotifications(db: PrismaClient, options: { pidPayout?: string; limit?: number; deliver?: Delivery } = {}) {
  const deliver = options.deliver || smtpDelivery;
  const limit = Math.min(3, Math.max(1, options.limit || 3));
  const result = { delivered: 0, failed: 0 };
  for (let index = 0; index < limit; index++) {
    const token = randomUUID();
    const notice = await db.$transaction(async tx => {
      const rows = options.pidPayout
        ? await tx.$queryRaw<Notice[]>`SELECT pidPayout,attempts FROM payout_request_notifications WHERE pidPayout=${options.pidPayout} AND deliveredAt IS NULL AND availableAt<=NOW(3) AND (leaseUntil IS NULL OR leaseUntil<NOW(3)) LIMIT 1 FOR UPDATE SKIP LOCKED`
        : await tx.$queryRaw<Notice[]>`SELECT pidPayout,attempts FROM payout_request_notifications WHERE deliveredAt IS NULL AND availableAt<=NOW(3) AND (leaseUntil IS NULL OR leaseUntil<NOW(3)) ORDER BY availableAt,pidPayout LIMIT 1 FOR UPDATE SKIP LOCKED`;
      const row = rows[0];
      if (!row) return null;
      await tx.$executeRaw`UPDATE payout_request_notifications SET leaseToken=${token},leaseUntil=DATE_ADD(NOW(3),INTERVAL 5 MINUTE),attempts=attempts+1 WHERE pidPayout=${row.pidPayout}`;
      return row;
    });
    if (!notice) break;
    try {
      const request = await db.payoutrequest.findUnique({ where: { pidPayout: notice.pidPayout } });
      if (!request?.pidUser || !Number.isFinite(request.amount) || Number(request.amount) <= 0) throw new Error('REQUEST_UNAVAILABLE');
      const user = await db.users.findUnique({ where: { pidUser: request.pidUser }, select: { userFirstname: true, userLastname: true, userEmail: true } });
      if (!user) throw new Error('CUSTOMER_UNAVAILABLE');
      const admins = await db.admin.findMany({ where: { userStatus: { in: ['superadmin', 'L1'] } }, select: { userEmail: true } });
      const recipients = [...new Set(admins.map(row => row.userEmail.trim().toLowerCase()).filter(email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))];
      if (!recipients.length) throw new Error('NO_RECIPIENT');
      const mail = payoutRequestMail({ pidPayout: request.pidPayout, amount: request.amount!, reference: request.reference, status: request.status, createdAt: request.createdAt, name: `${user.userFirstname || ''} ${user.userLastname || ''}`.trim() || 'Customer', email: user.userEmail });
      let recipientFailed = false;
      for (const recipient of recipients) {
        const recipientHash = createHash('sha256').update(recipient).digest('hex');
        const receipt = await db.$queryRaw<Array<{ present: number }>>`SELECT 1 AS present FROM payout_request_notification_receipts WHERE pidPayout=${notice.pidPayout} AND recipientHash=${recipientHash}`;
        if (receipt.length) continue;
        try {
          await deliver({ to: recipient, ...mail, messageId: `<payout-request-${notice.pidPayout}-${recipientHash.slice(0, 16)}@sureimports.com>` });
          await db.$executeRaw`INSERT IGNORE INTO payout_request_notification_receipts (pidPayout,recipientHash) VALUES (${notice.pidPayout},${recipientHash})`;
          result.delivered++;
        } catch { recipientFailed = true; }
      }
      if (recipientFailed) throw new Error('DELIVERY_FAILED');
      await db.$executeRaw`UPDATE payout_request_notifications SET deliveredAt=NOW(3),leaseToken=NULL,leaseUntil=NULL,lastError=NULL WHERE pidPayout=${notice.pidPayout} AND leaseToken=${token}`;
    } catch {
      result.failed++;
      const delay = Math.min(3600, 60 * 2 ** Math.min(notice.attempts, 6));
      await db.$executeRaw`UPDATE payout_request_notifications SET leaseToken=NULL,leaseUntil=NULL,lastError='DELIVERY_RETRY_REQUIRED',availableAt=DATE_ADD(NOW(3),INTERVAL ${delay} SECOND) WHERE pidPayout=${notice.pidPayout} AND leaseToken=${token}`;
    }
  }
  return result;
}
