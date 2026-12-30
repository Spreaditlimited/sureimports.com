import { createMarketingUnsubscribeToken } from '@/lib/marketing/unsubscribeToken';
import { prisma } from '@/lib/prisma';
import xMail from '@/lib/email/xMail';
import { money, stageLabels, campaignStages } from './policy';
const escape = (v: unknown) =>
  String(v || '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
export async function deliverGroupBuyEmails(
  options: { send?: typeof xMail; limit?: number; deadline?: number } = {},
) {
  if (
    !options.send &&
    (process.env.NODE_ENV !== 'production' ||
      process.env.GROUP_BUY_EMAILS_ENABLED !== '1')
  )
    return { disabled: true, sent: 0 };
  const send = options.send || xMail;
  await prisma.$executeRaw`UPDATE group_buy_outbox SET status='REVIEW',lastError='EMAIL_OUTCOME_UNCONFIRMED',updatedAt=NOW(3) WHERE status='SENDING' AND leaseUntil<NOW(3)`;
  const rows = await prisma.$queryRaw<
    any[]
  >`SELECT n.*,u.userEmail,c.title,c.slug,c.status campaignStatus,c.closesAt,p.reference,p.quantity,p.amountMinor,p.status purchaseStatus,p.variant,m.pidContact,m.status contactStatus,m.consentStatus,m.unsubscribedAt,m.bouncedAt,m.complainedAt FROM group_buy_outbox n JOIN users u ON u.pidUser=n.pidUser JOIN group_buy_campaigns c ON c.id=n.campaignId LEFT JOIN group_buy_purchases p ON p.id=n.purchaseId LEFT JOIN marketing_contacts m ON m.email=u.userEmail WHERE n.status='PENDING' ORDER BY (n.kind='INVITATION'),n.createdAt LIMIT ${Math.min(options.limit || 10, 20)}`;
  let sent = 0;
  const deadline = options.deadline || Date.now() + 40000;
  for (const row of rows) {
    if (Date.now() > deadline) break;
    const staleUpdate =
      ['PURCHASING', 'CHINA_RECEIVED', 'SHIPPED'].includes(row.kind) &&
      (campaignStages as readonly string[]).indexOf(row.campaignStatus) >
        (campaignStages as readonly string[]).indexOf(row.kind);
    const closedInvite =
      row.kind === 'INVITATION' &&
      (row.campaignStatus !== 'OPEN' || new Date(row.closesAt) <= new Date());
    if (staleUpdate || closedInvite) {
      await prisma.$executeRaw`UPDATE group_buy_outbox SET status='SKIPPED',updatedAt=NOW(3) WHERE id=${row.id} AND status='PENDING'`;
      continue;
    }

    if (
      row.bouncedAt ||
      row.complainedAt ||
      (row.kind === 'INVITATION' &&
        (row.contactStatus !== 'ACTIVE' ||
          row.unsubscribedAt ||
          row.consentStatus === 'UNSUBSCRIBED' ||
          row.consentStatus === 'OPTED_OUT'))
    ) {
      await prisma.$executeRaw`UPDATE group_buy_outbox SET status='SKIPPED',updatedAt=NOW(3) WHERE id=${row.id} AND status='PENDING'`;
      continue;
    }
    if (
      !(await prisma.$executeRaw`UPDATE group_buy_outbox SET status='SENDING',attempts=attempts+1,leaseUntil=DATE_ADD(NOW(3),INTERVAL 5 MINUTE),updatedAt=NOW(3) WHERE id=${row.id} AND status='PENDING'`)
    )
      continue;
    const description: Record<string, string> = {
      RECEIPT: `We have recorded your payment of ${money(row.amountMinor || 0)} for ${row.quantity} × ${escape(row.variant)}. ${row.purchaseStatus === 'REFUND_AVAILABLE' ? 'A refund is available for this payment.' : 'Your purchase is recorded in your dashboard.'}`,
      REFUND:
        'A full refund is available in your dashboard. Choose your supported wallet or bank refund option. No international shipping balance is due.',
      FUNDED:
        'Your group reached its target. Sure Imports will now arrange the purchase.',
      ARRIVED:
        'Your products have arrived at our Lagos office. Collect them, or request a separate quote for delivery to your address.',
      COLLECTED:
        'Your products have been handed over. The confirmation is saved in your dashboard.',
      INVITATION:
        'Sure Imports has opened a Group Buy you may be interested in. View the product, inclusive price and closing date before deciding.',
      UPDATE: `Your group purchase is now at this stage: ${escape(stageLabels[row.campaignStatus] || row.campaignStatus)}.`,
    };
    try {
      const unsubscribe =
        row.kind === 'INVITATION'
          ? `<br /><br /><a href="https://www.sureimports.com/api/marketing/unsubscribe?token=${encodeURIComponent(createMarketingUnsubscribeToken(row.userEmail, row.pidContact))}">Unsubscribe from promotional emails</a>`
          : '';
      await send({
        xEmail: row.userEmail,
        xTitle: `${row.kind === 'RECEIPT' ? 'Payment received' : row.kind === 'REFUND' ? 'Refund available' : 'Group Buy update'} · ${row.title}`,
        xBodyTitle: escape(row.title),
        xBody1:
          description[row.kind] ||
          `Your group purchase has progressed to: ${escape(stageLabels[row.kind] || row.kind)}.`,
        xBody2:
          'Group Buy prices include shipping and clearing to our Lagos office. Onward delivery is quoted and paid separately.' +
          unsubscribe,
        xButtonTitle:
          row.kind === 'INVITATION'
            ? 'See this Group Buy'
            : 'View my Group Buys',
        xButtonLink:
          row.kind === 'INVITATION'
            ? `https://www.sureimports.com/group-buy/${row.slug}`
            : 'https://www.sureimports.com/dashboard/group-buy',
      });
      await prisma.$executeRaw`UPDATE group_buy_outbox SET status='SENT',leaseUntil=NULL,updatedAt=NOW(3) WHERE id=${row.id}`;
      sent++;
    } catch {
      // Lost acknowledgements must never create an automatic duplicate email.
      await prisma.$executeRaw`UPDATE group_buy_outbox SET status='REVIEW',lastError='EMAIL_OUTCOME_UNCONFIRMED',leaseUntil=NULL,updatedAt=NOW(3) WHERE id=${row.id}`;
    }
  }
  return { sent };
}
