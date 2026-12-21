import 'server-only';
import { createHmac } from 'node:crypto';
import { Prisma } from '@prisma/client';
import type { CommissionForRelease, PaidEvidence } from './releasePolicy';

/** Re-read LineScout's payment rather than trusting an old delivered outbox event. */
export async function lineScoutReleaseEvidence(
  tx: Prisma.TransactionClient,
  c: CommissionForRelease,
): Promise<PaidEvidence | null> {
  if (!c.paymentLedgerEntryId) return null;
  const [ledger] = await tx.$queryRaw<
    Array<{
      sourcePaymentType: string;
      sourcePaymentId: string;
      customerReference: string;
      sourceSystem: string;
      status: string;
      originalCurrency: string;
      originalAmount: Prisma.Decimal;
      eligibleAmount: Prisma.Decimal;
      settlementCurrency: string | null;
      settlementAmount: Prisma.Decimal | null;
      billingUnit: string | null;
      eligibleQuantity: Prisma.Decimal | null;
    }>
  >`SELECT * FROM payment_ledger_entries WHERE id=${c.paymentLedgerEntryId} FOR UPDATE`;
  if (
    !ledger ||
    ledger.sourceSystem !== 'LINESCOUT' ||
    ledger.status !== 'COMPLETED'
  )
    return null;
  const secret = process.env.LINESCOUT_LEDGER_SECRET?.trim();
  if (!secret) return null;
  const body = JSON.stringify({
    type: ledger.sourcePaymentType,
    id: ledger.sourcePaymentId,
  });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac('sha256', secret)
    .update(`${timestamp}.${body}`)
    .digest('hex');
  const response = await fetch(
    'https://linescout.sureimports.com/api/internal/affiliate-payment-proof',
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-sureimports-timestamp': timestamp,
        'x-sureimports-signature': signature,
      },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    },
  );
  if (!response.ok) return null;
  const proof = await response.json();
  if (
    proof.customerReference !== ledger.customerReference ||
    proof.currency !== ledger.originalCurrency ||
    !new Prisma.Decimal(String(proof.amount)).eq(ledger.originalAmount) ||
    !new Prisma.Decimal(String(proof.eligibleAmount)).eq(
      ledger.eligibleAmount,
    ) ||
    !proof.customerEmail ||
    !proof.paidAt
  )
    return null;
  if (
    ledger.billingUnit &&
    (proof.billingUnit !== ledger.billingUnit ||
      !new Prisma.Decimal(String(proof.quantity)).eq(
        ledger.eligibleQuantity || 0,
      ))
  )
    return null;
  let amount = ledger.originalAmount;
  let eligible = ledger.eligibleAmount;
  let currency = ledger.originalCurrency;
  if (!['NGN', 'USD'].includes(currency)) {
    if (
      ledger.settlementCurrency !== 'USD' ||
      !ledger.settlementAmount ||
      ledger.originalAmount.lte(0)
    )
      return null;
    currency = 'USD';
    amount = ledger.settlementAmount;
    eligible = amount
      .mul(ledger.eligibleAmount)
      .div(ledger.originalAmount)
      .toDecimalPlaces(2);
  }
  return {
    paid: proof.status === 'COMPLETED',
    reference: `linescout:${ledger.sourcePaymentType}:${ledger.sourcePaymentId}`,
    currency,
    amount: amount.toString(),
    eligibleAmount: eligible.toString(),
    customerReference: ledger.customerReference,
    customerEmail: proof.customerEmail,
    billingUnit: ledger.billingUnit,
    eligibleQuantity: ledger.eligibleQuantity?.toString() || null,
    paidAt: new Date(proof.paidAt),
  };
}
