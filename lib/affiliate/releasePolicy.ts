import { Prisma } from '@prisma/client';

export const AFFILIATE_REVIEW_DAYS = 14;
export const AFFILIATE_REVIEW_MS = AFFILIATE_REVIEW_DAYS * 86_400_000;
export type CommissionForRelease = {
  id: number;
  pidConversion: string;
  affiliateId: number;
  serviceId: number;
  referralId: number | null;
  externalOrderReference: string;
  externalPaymentReference: string | null;
  paymentCurrency: string;
  grossAmount: Prisma.Decimal;
  eligibleAmount: Prisma.Decimal;
  commissionCurrency: string;
  commissionAmount: Prisma.Decimal;
  commissionRate: Prisma.Decimal | null;
  commissionBasisUnit: string | null;
  commissionBasisQuantity: Prisma.Decimal | null;
  status: string;
  releaseMode: string;
  releaseAt: Date | null;
  createdAt: Date;
  sourceSystem: string;
  sourceEventKey: string | null;
  paymentLedgerEntryId: number | null;
};
export type PaidEvidence = {
  paid: boolean;
  reference: string;
  currency: string;
  amount: string | number;
  customerReference: string | null;
  customerEmail: string | null;
  eligibleAmount?: string | number;
  eligibleQuantity?: string | number | null;
  billingUnit?: string | null;
  ownerAffiliateId?: number | null;
  paidAt?: Date | null;
};

/** Never let a shortened releaseAt or an edited service setting bypass 14 full days. */
export function releasePolicyReason(
  conversion: CommissionForRelease,
  now: Date,
) {
  if (conversion.status !== 'PENDING') return 'NOT_PENDING';
  if (conversion.releaseMode !== 'AUTOMATIC')
    return 'AUTOMATIC_RELEASE_NOT_ENABLED';
  if (
    !conversion.releaseAt ||
    !Number.isFinite(conversion.releaseAt.getTime()) ||
    now.getTime() <
      Math.max(
        conversion.releaseAt.getTime(),
        conversion.createdAt.getTime() + AFFILIATE_REVIEW_MS,
      )
  )
    return 'REVIEW_PERIOD_NOT_COMPLETE';
  if (!conversion.externalPaymentReference) return 'PAYMENT_REFERENCE_MISSING';
  if (
    !['NGN', 'USD'].includes(conversion.commissionCurrency) ||
    conversion.commissionCurrency !== conversion.paymentCurrency
  )
    return 'UNSUPPORTED_COMMISSION_CURRENCY';
  const gross = new Prisma.Decimal(conversion.grossAmount);
  const eligible = new Prisma.Decimal(conversion.eligibleAmount);
  const commission = new Prisma.Decimal(conversion.commissionAmount);
  if (
    !gross.isFinite() ||
    !eligible.isFinite() ||
    !commission.isFinite() ||
    gross.lte(0) ||
    eligible.lte(0) ||
    eligible.gt(gross) ||
    commission.lte(0) ||
    commission.gt(eligible)
  )
    return 'INVALID_COMMISSION_AMOUNTS';
  return null;
}

export function paymentEvidenceReason(
  c: CommissionForRelease,
  evidence: PaidEvidence | null,
) {
  if (!evidence) return 'SOURCE_PAYMENT_UNVERIFIED';
  if (!evidence.paid) return 'SOURCE_PAYMENT_NOT_PAID';
  if (
    evidence.reference !== c.externalPaymentReference ||
    evidence.currency.toUpperCase() !== c.paymentCurrency
  )
    return 'SOURCE_PAYMENT_MISMATCH';
  const amount = new Prisma.Decimal(String(evidence.amount));
  if (!amount.isFinite() || !amount.eq(c.grossAmount))
    return 'SOURCE_AMOUNT_MISMATCH';
  if (
    evidence.eligibleAmount !== undefined &&
    !new Prisma.Decimal(String(evidence.eligibleAmount)).eq(c.eligibleAmount)
  )
    return 'ELIGIBLE_AMOUNT_MISMATCH';
  if (
    c.commissionBasisUnit &&
    evidence.billingUnit &&
    c.commissionBasisUnit !== evidence.billingUnit
  )
    return 'BILLING_UNIT_MISMATCH';
  if (
    c.commissionBasisQuantity &&
    evidence.eligibleQuantity != null &&
    !c.commissionBasisQuantity.eq(evidence.eligibleQuantity)
  )
    return 'BILLABLE_QUANTITY_MISMATCH';
  return null;
}
