import 'server-only';
import { Prisma } from '@prisma/client';
import { gadgetCommissionBasis, isCommissionableGadget } from './gadgets';
import type { CommissionForRelease, PaidEvidence } from './releasePolicy';
import { lineScoutReleaseEvidence } from './releaseLineScout';

type Row = Record<string, unknown>;
const paid = (v: unknown) =>
  [
    'PAID',
    'COMPLETED',
    'FULFILLED',
    'SUCCESS',
    'SUCCESSFUL',
    'VERIFIED',
    'CONFIRMED',
  ].includes(String(v).toUpperCase());
const text = (v: unknown) => (v == null ? null : String(v));
const major = (v: unknown) => new Prisma.Decimal(String(v)).div(100).toFixed(2);
const date = (v: unknown) => (v ? new Date(String(v)) : null);
async function verifyPaystackTransaction(reference: string) {
  const key =
    process.env.NEXT_SECRET_PAYSTACK_SECRET_KEY ||
    process.env.PAYSTACK_SECRET_KEY;
  if (!key) return null;
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${key}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
    },
  );
  const body = await response.json();
  return response.ok && body.status ? body.data : null;
}
const evidence = (
  c: CommissionForRelease,
  r: Row,
  extras: Partial<PaidEvidence> = {},
): PaidEvidence => ({
  paid: paid(r.status),
  reference: String(r.reference),
  currency: String(r.currency),
  amount: String(r.amount),
  customerReference: text(r.pidUser),
  customerEmail: text(r.email),
  paidAt: date(r.paidAt),
  ...extras,
});

/** Read authoritative source rows. Unknown source formats remain held, never guessed. */
export async function commissionPaymentEvidence(
  tx: Prisma.TransactionClient,
  c: CommissionForRelease,
): Promise<PaidEvidence | null> {
  const order = c.externalOrderReference;
  const payment = c.externalPaymentReference || '';
  if (c.sourceSystem === 'LINESCOUT') return lineScoutReleaseEvidence(tx, c);
  if (order.startsWith('shop:')) {
    const [r] = await tx.$queryRaw<
      Row[]
    >`SELECT reference,pidUser,status,amountMinor,'NGN' currency,items,paidAt FROM shop_checkouts WHERE reference=${order.slice(5)} FOR UPDATE`;
    if (!r) return null;
    const items = typeof r.items === 'string' ? JSON.parse(r.items) : r.items;
    if (!Array.isArray(items)) return null;
    const basis = gadgetCommissionBasis(items);
    const [buyer] = await tx.$queryRaw<
      Row[]
    >`SELECT userEmail email FROM users WHERE pidUser=${String(r.pidUser)} LIMIT 1`;
    const [providerRow] = await tx.$queryRaw<
      Row[]
    >`SELECT provider FROM shop_checkouts WHERE reference=${String(r.reference)}`;
    const expected = `${String(providerRow.provider).toLowerCase()}:${r.reference}`;
    return evidence(
      c,
      {
        ...r,
        amount: major(r.amountMinor),
        email: buyer?.email,
        reference: expected,
      },
      {
        eligibleAmount: major(basis.eligibleMinor),
        eligibleQuantity: basis.quantity,
        billingUnit: 'GADGET',
      },
    );
  }
  if (order.startsWith('pay-small-small:') && payment.startsWith('wallet:')) {
    const rows = await tx.$queryRaw<
      Row[]
    >`SELECT p.paymentStatus status,p.currency,p.amount,p.pidUser,p.payerEmail email,p.txRef,p.paymentExt1,p.createdAt paidAt FROM payments p WHERE p.serviceName='PAY_SMALL_SMALL' AND p.serviceID=${order.slice(16)} AND p.txRef=${payment.slice(7)} FOR UPDATE`;
    if (rows.length !== 1) return null;
    const [r] = rows;
    const snapshot = JSON.parse(String(r.paymentExt1 || '{}'));
    if (
      snapshot.version !== 1 ||
      !isCommissionableGadget(snapshot.category) ||
      !Number.isSafeInteger(snapshot.quantity) ||
      snapshot.quantity <= 0
    )
      return null;
    return evidence(
      c,
      { ...r, reference: `wallet:${r.txRef}` },
      {
        eligibleQuantity: snapshot.quantity,
        billingUnit: 'GADGET',
        eligibleAmount: String(r.amount),
      },
    );
  }
  if (order.startsWith('supplier-report:')) {
    const [r] = await tx.$queryRaw<
      Row[]
    >`SELECT * FROM intelligence_report_orders WHERE pidOrder=${order.slice(16)} FOR UPDATE`;
    if (!r) return null;
    const reference = `${r.paymentProvider}:${r.providerCaptureReference || r.providerReference || r.pidOrder}`;
    return evidence(
      c,
      { ...r, reference, amount: major(r.amountMinor) },
      {
        paid:
          paid(r.status) && Boolean(r.paidAt) && !r.refundedAt && !r.revokedAt,
        eligibleAmount: major(r.amountMinor),
      },
    );
  }
  if (order.startsWith('supplier-verification:')) {
    const rows = await tx.$queryRaw<
      Row[]
    >`SELECT p.*,v.pidUser FROM supplier_verification_payments p JOIN verify_supplier v ON v.pidVerifySupplier=p.requestId WHERE p.requestId=${order.slice(22)} AND p.paymentPurpose<>'PHYSICAL_VISIT' FOR UPDATE`;
    const matching = rows.filter(
      (r) =>
        `${r.paymentProvider}:${r.providerCaptureReference || r.providerReference || r.pidPayment}` ===
        payment,
    );
    if (matching.length !== 1) return null;
    const [r] = matching;
    return evidence(
      c,
      { ...r, reference: payment, amount: major(r.amountMinor) },
      {
        paid: paid(r.status) && Boolean(r.paidAt),
        eligibleAmount: major(r.serviceFeeMinor),
      },
    );
  }
  if (order.startsWith('shipping-invoice:')) {
    const [r] = await tx.$queryRaw<
      Row[]
    >`SELECT i.*,s.affiliateId ownerAffiliateId,s.commissionCurrency snapshotCurrency,s.eligibleQuantity,s.billingUnit,s.commissionAmount snapshotAmount,s.status snapshotStatus,s.pidInvoice FROM invoices i JOIN invoice_affiliate_commission_snapshots s ON s.pidInvoice=i.pidInvoice WHERE i.pidInvoice=${order.slice(17)} FOR UPDATE`;
    if (
      !r ||
      String(r.snapshotStatus) === 'VOIDED' ||
      !new Prisma.Decimal(String(r.snapshotAmount)).eq(c.commissionAmount)
    )
      return null;
    return evidence(
      c,
      {
        ...r,
        reference: `shipping-invoice:${r.pidInvoice}:paid`,
        amount: String(r.grandTotal),
        email: r.customerEmail,
      },
      {
        paid:
          String(r.status) === 'PAID' &&
          new Prisma.Decimal(String(r.balanceDue)).lte(0) &&
          new Prisma.Decimal(String(r.amountPaid)).gte(String(r.grandTotal)),
        ownerAffiliateId: Number(r.ownerAffiliateId),
        eligibleQuantity: String(r.eligibleQuantity),
        billingUnit: String(r.billingUnit),
      },
    );
  }
  if(order.startsWith('shop:SHOP2_PARTNER_')||order.startsWith('procurement:PROC_PARTNER_'))return null;
  if (order.startsWith('procurement:')) {
    const pidOrder = order.slice(12);
    const partner = await tx.$queryRaw<
      Row[]
    >`SELECT pidOrder FROM orders WHERE pidOrder=${pidOrder} AND orderType IN ('PARTNER_PROCUREMENT','PARTNER_API') LIMIT 1`;
    if (partner.length) return null;
    if (payment.startsWith('bank:')) {
      const [r] = await tx.$queryRaw<
        Row[]
      >`SELECT pidUser,bankStatus status,currency,amount,pidBankPayment FROM bank_payment WHERE pidBankPayment=${payment.slice(5)} AND pidOrder=${pidOrder} FOR UPDATE`;
      return r
        ? evidence(c, { ...r, reference: `bank:${r.pidBankPayment}` })
        : null;
    }
    const rows = await tx.$queryRaw<
      Row[]
    >`SELECT p.pidUser,p.paymentStatus status,p.currency,p.amount,p.payerEmail email,p.createdAt paidAt,p.txRef FROM payments p JOIN orders o ON o.pidOrder=p.serviceID WHERE p.serviceID=${pidOrder} AND p.txRef=${payment.slice(payment.indexOf(':') + 1)} AND LOWER(COALESCE(o.status,'')) NOT IN ('cancelled','canceled','refunded','reversed') FOR UPDATE`;
    const r = rows.length === 1 ? rows[0] : null;
    return r
      ? evidence(c, { ...r, reference: `${payment.split(':')[0]}:${r.txRef}` })
      : null;
  }
  if (order.startsWith('supplier-intelligence:')) {
    const subscriptionId = order.slice(22).split(':')[0];
    const [sub] = await tx.$queryRaw<
      Row[]
    >`SELECT pidUser,email FROM intelligence_subscriptions WHERE pidSubscription=${subscriptionId} LIMIT 1`;
    if (!sub) return null;
    if (payment.startsWith('paystack:')) {
      const p = await verifyPaystackTransaction(payment.slice(9));
      if (!p) return null;
      return evidence(
        c,
        {
          ...sub,
          reference: `paystack:${p.reference}`,
          status: p.status,
          currency: p.currency,
          amount: major(p.amount),
          paidAt: p.paid_at,
        },
        {
          paid:
            p.status === 'success' &&
            String(p.customer?.email || '').toLowerCase() ===
              String(sub.email).toLowerCase(),
        },
      );
    }
    if (payment.startsWith('paypal:')) {
      const [r] = await tx.$queryRaw<
        Row[]
      >`SELECT p.*,c.pidUser,c.currency,c.environment FROM intelligence_paypal_payments p JOIN intelligence_paypal_checkouts c ON c.id=p.checkoutId WHERE p.paymentReference=${'paypal:live:' + payment.slice(7)} AND c.pidSubscription=${subscriptionId} FOR UPDATE`;
      return r
        ? evidence(
            c,
            {
              ...r,
              email: sub.email,
              reference: payment,
              amount: major(r.amountMinor),
            },
            { paid: r.status === 'COMPLETED' && r.environment === 'live' },
          )
        : null;
    }
  }
  return null;
}
