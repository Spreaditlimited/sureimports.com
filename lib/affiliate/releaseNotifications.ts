import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import transporter from '@/lib/email/config/nodemailerConfig';
import mailTemplate, {
  escapeEmailText as esc,
} from '@/lib/email/temp/mailTemplate2';
import { sendAffiliateAccountNotification } from './emailNotifications';

type Mail = { to: string; subject: string; html: string; messageId: string };
type Notice = {
  eventKey: string;
  eventType: string;
  conversionId: number | null;
  payoutId: number | null;
};
type Detail = {
  eventKey: string;
  eventType: string;
  reference: string;
  affiliateId: number;
  referralCode: string;
  currency: string;
  amount: string;
  status: string;
};
type Batch = { id: string; attempts: number };
const reviewUrl = 'https://admin.sureimports.com/dashboard/affiliate-payouts';
const money = (amount: string, currency: string) =>
  new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount));

export function commissionDueMail(rows: Detail[]) {
  const totals = new Map<string, number>();
  for (const r of rows) {
    const key = `${r.eventType}:${r.currency}`;
    totals.set(key, (totals.get(key) || 0) + Number(r.amount));
  }
  const summary = [...totals].map(([key, total]) => {
    const [kind, currency] = key.split(':');
    return `${kind === 'PAYOUT_REQUESTED' ? 'Payouts requested' : kind === 'COMMISSION_HELD' ? 'Held for investigation' : 'Commissions released'}: ${money(String(total), currency)}`;
  });
  const subject = `Affiliate commissions: ${rows.length} update${rows.length === 1 ? '' : 's'} ready`;
  const table = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rows.map((r) => `<tr><td style="padding:10px 4px;border-bottom:1px solid #e2e8f0">${esc(r.eventType === 'PAYOUT_REQUESTED' ? 'Payout requested' : r.eventType === 'COMMISSION_HELD' ? 'Commission needs investigation' : 'Commission became available')}<br><strong>${esc(r.referralCode)}</strong><br>${r.eventType === 'PAYOUT_REQUESTED' ? esc(r.reference) : `<a href="${reviewUrl}?commission=${encodeURIComponent(r.reference)}">${esc(r.reference)}</a>`}</td><td style="padding:10px 4px;border-bottom:1px solid #e2e8f0;text-align:right">${esc(money(r.amount, r.currency))}<br>${esc(r.status)}</td></tr>`).join('')}</table>`;
  return {
    subject,
    html: mailTemplate({
      zTitle: subject,
      zBodyTitle: 'Affiliate payment updates',
      zLabel: 'AFFILIATE OPERATIONS',
      zBody1: `<p>${summary.map(esc).join('<br>')}</p>${table}`,
      zBody2:
        'Released commission totals are before any applicable refund deductions and are not automatic transfers. Check the current payable balance and any holds in the dashboard. Process submitted payout requests through the existing payment controls.',
      zButtonTitle: 'Open affiliate payouts',
      zButtonLink: reviewUrl,
    }) as string,
  };
}

async function details(db: PrismaClient, batchId: string) {
  return db.$queryRaw<
    Detail[]
  >`SELECT n.eventKey,n.eventType,COALESCE(c.pidConversion,p.pidPayout) reference,COALESCE(c.affiliateId,p.affiliateId) affiliateId,a.referralCode,COALESCE(c.commissionCurrency,p.currency) currency,CAST(COALESCE(c.commissionAmount,p.amount) AS CHAR) amount,COALESCE(c.status,p.status) status FROM affiliate_commission_notice_items n LEFT JOIN affiliate_conversions c ON c.id=n.conversionId LEFT JOIN affiliate_payouts p ON p.id=n.payoutId JOIN affiliate_accounts a ON a.id=COALESCE(c.affiliateId,p.affiliateId) WHERE n.batchId=${batchId} ORDER BY n.createdAt,n.eventKey`;
}

/** Durable batches + recipient receipts. SMTP remains at-least-once after an ambiguous acknowledgement. */
export async function deliverCommissionDueNotices(
  db: PrismaClient,
  options: { deliver?: (mail: Mail) => Promise<void>; limit?: number } = {},
) {
  const deliver =
    options.deliver ||
    (async (mail) => {
      const info = await transporter.sendMail({
        from: `"Sure Imports" <${process.env.SMTP_EMAIL}>`,
        ...mail,
      });
      if (!info.accepted?.length) throw Error('SMTP_NOT_ACCEPTED');
    });
  const result = { adminEmails: 0, affiliateEmails: 0, failed: 0 };
  for (let run = 0; run < Math.min(3, Math.max(1, options.limit || 2)); run++) {
    const token = randomUUID();
    const batch = await db.$transaction(async (tx) => {
      let [row] = await tx.$queryRaw<
        Batch[]
      >`SELECT id,attempts FROM affiliate_commission_notice_batches WHERE deliveredAt IS NULL AND availableAt<=NOW(3) AND (leaseUntil IS NULL OR leaseUntil<NOW(3)) ORDER BY availableAt,id LIMIT 1 FOR UPDATE SKIP LOCKED`;
      if (!row) {
        const items = await tx.$queryRaw<
          Notice[]
        >`SELECT eventKey,eventType,conversionId,payoutId FROM affiliate_commission_notice_items WHERE batchId IS NULL ORDER BY createdAt,eventKey LIMIT 25 FOR UPDATE SKIP LOCKED`;
        if (!items.length) return null;
        row = { id: randomUUID(), attempts: 0 };
        await tx.$executeRaw`INSERT INTO affiliate_commission_notice_batches (id) VALUES (${row.id})`;
        for (const item of items)
          await tx.$executeRaw`UPDATE affiliate_commission_notice_items SET batchId=${row.id} WHERE eventKey=${item.eventKey} AND batchId IS NULL`;
      }
      await tx.$executeRaw`UPDATE affiliate_commission_notice_batches SET leaseToken=${token},leaseUntil=DATE_ADD(NOW(3),INTERVAL 5 MINUTE),attempts=attempts+1,status='SENDING' WHERE id=${row.id}`;
      return row;
    });
    if (!batch) break;
    try {
      const all = await details(db, batch.id);
      // A later void/cancellation should not trigger a new claim that an amount is currently payable.
      const rows = all.filter((r) =>
        r.eventType === 'COMMISSION_AVAILABLE'
          ? ['AVAILABLE', 'RESERVED', 'PAID'].includes(r.status)
          : r.eventType === 'COMMISSION_HELD'
            ? r.status === 'PENDING'
            : ['REQUESTED', 'PROCESSING', 'OTP_REQUIRED'].includes(r.status),
      );
      if (rows.length) {
        const admins = await db.admin.findMany({
          where: { userStatus: { in: ['superadmin', 'L1'] } },
          select: { userEmail: true },
        });
        const recipients = [
          ...new Set(
            admins
              .map((a) => a.userEmail.trim().toLowerCase())
              .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)),
          ),
        ];
        if (!recipients.length) throw Error('NO_FINANCIAL_ADMIN_RECIPIENT');
        for (const to of recipients) {
          const hash = createHash('sha256').update(to).digest('hex');
          const receipt = await db.$queryRaw<
            Array<{ present: number }>
          >`SELECT 1 present FROM affiliate_commission_notice_receipts WHERE batchId=${batch.id} AND recipientHash=${hash}`;
          if (receipt.length) continue;
          await deliver({
            to,
            ...commissionDueMail(rows),
            messageId: `<affiliate-due-${batch.id}-${hash.slice(0, 16)}@sureimports.com>`,
          });
          await db.$executeRaw`INSERT IGNORE INTO affiliate_commission_notice_receipts (batchId,recipientHash) VALUES (${batch.id},${hash})`;
          result.adminEmails++;
        }
        for (const row of rows.filter(
          (r) =>
            r.eventType === 'COMMISSION_AVAILABLE' && r.status === 'AVAILABLE',
        )) {
          const eventKey = `commission:available:${row.reference}`;
          await sendAffiliateAccountNotification({
            affiliateId: row.affiliateId,
            eventKey,
            eventType: 'COMMISSION_AVAILABLE',
            subject: 'Your affiliate commission is now available',
            title: 'Commission available',
            message:
              'This commission completed its review period and passed the release checks. Your available balance can be requested for payout, subject to applicable adjustments.',
            facts: [
              { label: 'Commission', value: money(row.amount, row.currency) },
              { label: 'Reference', value: row.reference },
            ],
            actionLabel: 'View earnings',
            actionPath: '/dashboard/earnings',
          });
          const event = await db.affiliate_email_events.findUnique({
            where: { eventKey },
            select: { status: true },
          });
          if (event?.status !== 'SENT') throw Error('AFFILIATE_EMAIL_RETRY');
          result.affiliateEmails++;
        }
      }
      await db.$executeRaw`UPDATE affiliate_commission_notice_batches SET deliveredAt=NOW(3),status='SENT',leaseToken=NULL,leaseUntil=NULL,lastError=NULL WHERE id=${batch.id} AND leaseToken=${token}`;
    } catch {
      const seconds = Math.min(3600, 60 * 2 ** Math.min(batch.attempts, 6));
      await db.$executeRaw`UPDATE affiliate_commission_notice_batches SET status='PENDING',lastError='DELIVERY_RETRY_REQUIRED',leaseToken=NULL,leaseUntil=NULL,availableAt=DATE_ADD(NOW(3),INTERVAL ${seconds} SECOND) WHERE id=${batch.id} AND leaseToken=${token}`;
      result.failed++;
    }
  }
  return result;
}
