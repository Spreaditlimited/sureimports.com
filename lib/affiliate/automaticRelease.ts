import 'server-only';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { affiliateEmailFingerprint } from './attribution';
import { commissionPaymentEvidence } from './releaseEvidence';
import {
  AFFILIATE_REVIEW_MS,
  releasePolicyReason,
  paymentEvidenceReason,
  type CommissionForRelease,
} from './releasePolicy';
import { assertRefundsReconciled } from '@/lib/refunds/payout-guard';

type Decision = { outcome: 'RELEASED' | 'HELD' | 'SKIPPED'; reason?: string };

async function saveCheck(
  tx: Prisma.TransactionClient,
  id: number,
  outcome: string,
  reason: string | null,
  now: Date,
) {
  const retry = new Date(now.getTime() + 60 * 60_000);
  await tx.$executeRaw`INSERT INTO affiliate_release_checks (conversionId,outcome,reason,checkedAt,nextCheckAt) VALUES (${id},${outcome},${reason},${now},${retry}) ON DUPLICATE KEY UPDATE outcome=VALUES(outcome),reason=VALUES(reason),checkedAt=VALUES(checkedAt),nextCheckAt=VALUES(nextCheckAt)`;
}

export async function releaseOneCommission(
  id: number,
  now = new Date(),
): Promise<Decision> {
  return prisma.$transaction(
    async (tx) => {
      const [c] = await tx.$queryRaw<
        CommissionForRelease[]
      >`SELECT * FROM affiliate_conversions WHERE id=${id} FOR UPDATE SKIP LOCKED`;
      if (!c || c.status !== 'PENDING') return { outcome: 'SKIPPED' };
      const hold = async (reason: string): Promise<Decision> => {
        await saveCheck(tx, c.id, 'HELD', reason, now);
        if (reason !== 'REVIEW_PERIOD_NOT_COMPLETE')
          await tx.$executeRaw`INSERT IGNORE INTO affiliate_commission_notice_items (eventKey,eventType,conversionId) VALUES (${'held:' + c.pidConversion + ':' + reason},'COMMISSION_HELD',${c.id})`;
        return { outcome: 'HELD', reason };
      };
      const reason = releasePolicyReason(c, now);
      if (reason) return hold(reason);
      const [account] = await tx.$queryRaw<
        Array<{
          status: string;
          emailVerifiedAt: Date | null;
          emailHash: string;
        }>
      >`SELECT status,emailVerifiedAt,emailHash FROM affiliate_accounts WHERE id=${c.affiliateId} FOR UPDATE`;
      if (!account || account.status !== 'ACTIVE' || !account.emailVerifiedAt)
        return hold('AFFILIATE_NOT_ACTIVE_AND_VERIFIED');
      const [service] = await tx.$queryRaw<
        Array<{ serviceKey: string; active: boolean; commissionType: string }>
      >`SELECT serviceKey,active,commissionType FROM affiliate_program_services WHERE id=${c.serviceId}`;
      if (!service?.active) return hold('SERVICE_NOT_ACTIVE');
      const reserved = await tx.$queryRaw<
        Array<{ id: number }>
      >`SELECT id FROM affiliate_payout_items WHERE conversionId=${c.id} LIMIT 1`;
      if (reserved.length) return hold('ALREADY_RESERVED_FOR_PAYOUT');
      if (
        service.serviceKey === 'PHONES_AND_LAPTOPS' &&
        (c.paymentCurrency !== 'NGN' || c.commissionCurrency !== 'NGN')
      )
        return hold('GADGETS_REQUIRE_NGN');
      if (!c.commissionRate) return hold('HISTORICAL_RATE_SNAPSHOT_MISSING');
      const expected = c.commissionBasisUnit
        ? c.commissionBasisQuantity?.mul(c.commissionRate)
        : service.commissionType === 'PERCENTAGE'
          ? c.eligibleAmount.mul(c.commissionRate).div(100)
          : c.commissionRate;
      if (!expected || !expected.toDecimalPlaces(2).eq(c.commissionAmount))
        return hold('COMMISSION_SNAPSHOT_MISMATCH');
      let proof;
      try {
        proof = await commissionPaymentEvidence(tx, c);
      } catch {
        return hold('SOURCE_VERIFICATION_UNAVAILABLE');
      }
      const evidenceReason = paymentEvidenceReason(c, proof);
      if (evidenceReason) return hold(evidenceReason);
      if (!proof) return hold('SOURCE_PAYMENT_UNVERIFIED');
      if (
        proof.paidAt &&
        (!Number.isFinite(proof.paidAt.getTime()) ||
          now.getTime() < proof.paidAt.getTime() + AFFILIATE_REVIEW_MS)
      )
        return hold('PAYMENT_REVIEW_PERIOD_NOT_COMPLETE');
      let buyerEmail = proof.customerEmail;
      if (
        proof.customerReference &&
        !proof.customerReference.startsWith('linescout:')
      ) {
        const [buyer] = await tx.$queryRaw<
          Array<{ userEmail: string }>
        >`SELECT userEmail FROM users WHERE pidUser=${proof.customerReference} LIMIT 1`;
        buyerEmail = buyer?.userEmail || buyerEmail;
      }
      if (!buyerEmail) return hold('CUSTOMER_IDENTITY_UNVERIFIED');
      if (affiliateEmailFingerprint(buyerEmail) === account.emailHash)
        return hold('SELF_REFERRAL');
      if (proof.ownerAffiliateId != null) {
        if (proof.ownerAffiliateId !== c.affiliateId)
          return hold('REQUEST_OWNER_MISMATCH');
      } else {
        const [referral] = await tx.$queryRaw<
          Array<{
            affiliateId: number;
            customerReference: string | null;
            pidReferral: string;
          }>
        >`SELECT affiliateId,customerReference,pidReferral FROM affiliate_referrals WHERE id=${c.referralId} FOR UPDATE`;
        if (!referral || referral.affiliateId !== c.affiliateId)
          return hold('REFERRAL_OWNER_MISMATCH');
        if (
          proof.customerReference &&
          referral.customerReference !== proof.customerReference
        )
          return hold('CUSTOMER_REFERRAL_MISMATCH');
        if (!proof.customerReference && !referral.customerReference) {
          // Anonymous reports may retain request-specific referral ownership before an account is connected.
          const [report] = await tx.$queryRaw<
            Array<{ affiliateReferralReference: string | null }>
          >`SELECT affiliateReferralReference FROM intelligence_report_orders WHERE pidOrder=${c.externalOrderReference.startsWith('supplier-report:') ? c.externalOrderReference.slice(16) : ''}`;
          if (
            !report ||
            report.affiliateReferralReference !== referral.pidReferral
          )
            return hold('UNCLAIMED_REFERRAL');
        }
      }
      try {
        await assertRefundsReconciled(tx, c.affiliateId, c.commissionCurrency);
      } catch {
        return hold('UNRESOLVED_REFUND_OR_DISPUTE');
      }
      const refunds = await tx.$queryRaw<
        Array<{ amount: Prisma.Decimal }>
      >`SELECT COALESCE(SUM(amount),0) amount FROM affiliate_refund_adjustments WHERE conversionId=${c.id}`;
      if (refunds[0]?.amount.gte(c.commissionAmount))
        return hold('COMMISSION_FULLY_RECOVERED');
      const changed = await tx.affiliate_conversions.updateMany({
        where: {
          id: c.id,
          status: 'PENDING',
          releaseMode: 'AUTOMATIC',
          payoutItem: { is: null },
        },
        data: {
          status: 'AVAILABLE',
          approvedAt: now,
          availableAt: now,
          voidedAt: null,
        },
      });
      if (changed.count !== 1) return { outcome: 'SKIPPED' };
      await saveCheck(tx, c.id, 'RELEASED', null, now);
      await tx.$executeRaw`INSERT IGNORE INTO affiliate_commission_notice_items (eventKey,eventType,conversionId) VALUES (${'available:' + c.pidConversion},'COMMISSION_AVAILABLE',${c.id})`;
      return { outcome: 'RELEASED' };
    },
    { timeout: 20000 },
  );
}

export async function releaseDueCommissions(
  options: { limit?: number; now?: Date } = {},
) {
  const limit = Math.max(1, Math.min(50, Math.trunc(options.limit || 25)));
  const now = options.now || new Date();
  const ids = await prisma.$queryRaw<Array<{ id: number }>>(
    Prisma.sql`SELECT c.id FROM affiliate_conversions c LEFT JOIN affiliate_release_checks r ON r.conversionId=c.id WHERE c.status='PENDING' AND c.releaseMode='AUTOMATIC' AND c.releaseAt<=${now} AND (r.conversionId IS NULL OR r.nextCheckAt<=${now}) ORDER BY c.releaseAt,c.id LIMIT ${limit}`,
  );
  const result = { checked: ids.length, released: 0, held: 0, skipped: 0 };
  for (const { id } of ids) {
    const decision = await releaseOneCommission(id, now);
    if (decision.outcome === 'RELEASED') result.released++;
    else if (decision.outcome === 'HELD') result.held++;
    else result.skipped++;
  }
  return result;
}
