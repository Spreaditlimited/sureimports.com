import { prisma } from '@/lib/prisma';
import { closeCampaign } from '@/lib/group-buy/store';
import { verify } from '@/lib/group-buy/payments';
import { deliverGroupBuyEmails } from '@/lib/group-buy/delivery';
export const maxDuration = 60;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const pending = await prisma.$queryRaw<
    any[]
  >`SELECT reference FROM group_buy_purchases WHERE status='RESERVED' AND initializationStartedAt IS NOT NULL AND paidAt IS NULL AND createdAt>DATE_SUB(NOW(3),INTERVAL 7 DAY) ORDER BY COALESCE(lastVerifiedAt,createdAt) LIMIT 5`;
  const deadline = Date.now() + 40000;
  for (const p of pending) {
    if (Date.now() > deadline) break;
    try {
      await verify(p.reference);
    } catch {
      /* Provider webhook or next reconciliation can recover; late money is refunded. */
    }
  }
  const rows = await prisma.$queryRaw<
    any[]
  >`SELECT id FROM group_buy_campaigns WHERE status='OPEN' AND closesAt<DATE_SUB(NOW(3),INTERVAL 15 MINUTE) ORDER BY closesAt LIMIT 5`;
  for (const c of rows) await closeCampaign(c.id);
  return Response.json({
    closed: rows.length,
    ...(await deliverGroupBuyEmails({ limit: 10, deadline: deadline + 10000 })),
  });
}
