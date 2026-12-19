import 'server-only';
import { prisma } from '@/lib/prisma';
import {
  recordAffiliateConversion,
  AFFILIATE_SERVICE_KEYS,
} from './commissions';
import { isCommissionableGadget } from './gadgets';

/** Retry only new, paid claims carrying a server-recorded gadget snapshot. */
export async function processPaySmallSmallAffiliate(pidPayment: string) {
  const payment = await prisma.payments.findUnique({ where: { pidPayment } });
  if (
    !payment ||
    payment.serviceName !== 'PAY_SMALL_SMALL' ||
    payment.paymentStatus !== 'PAID' ||
    payment.affiliatePayStatus !== 'GADGET_PENDING'
  )
    return;
  const snapshot = JSON.parse(payment.paymentExt1 || '{}');
  if (
    snapshot.version !== 1 ||
    !isCommissionableGadget(snapshot.category) ||
    !Number.isSafeInteger(snapshot.quantity) ||
    snapshot.quantity < 1 ||
    !payment.serviceID
  )
    throw new Error('Paid gadget commission snapshot needs review.');
  const result = await recordAffiliateConversion({
    customerReference: payment.pidUser,
    serviceKey: AFFILIATE_SERVICE_KEYS.PHONES_AND_LAPTOPS,
    externalOrderReference: `pay-small-small:${payment.serviceID}`,
    externalPaymentReference: `wallet:${payment.txRef}`,
    paymentCurrency: payment.currency || 'NGN',
    grossAmount: payment.amount,
    eligibleAmount: payment.amount,
    commissionBasisUnit: 'GADGET',
    commissionBasisQuantity: snapshot.quantity,
  });
  if (!result.recorded && result.reason !== 'NO_ATTRIBUTION')
    throw new Error(`Gadget commission remains pending: ${result.reason}`);
  await prisma.payments.updateMany({
    where: { pidPayment, affiliatePayStatus: 'GADGET_PENDING' },
    data: {
      affiliatePayStatus: result.recorded
        ? 'GADGET_RECORDED'
        : 'NO_ATTRIBUTION',
    },
  });
}
