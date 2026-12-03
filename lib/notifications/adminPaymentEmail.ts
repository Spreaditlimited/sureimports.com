import { escapeEmailText as escape } from '@/lib/email/temp/mailTemplate2';

type Input = {
  service: string;
  orderReference: string;
  paymentReference: string;
  amount: string;
  customerName?: string | null;
  customerEmail?: string | null;
  reviewRequired?: boolean;
};

/** Internal payment alert: customer identity, reconciliation references and staff action. */
export function adminPaymentEmail(input: Input) {
  const review = Boolean(input.reviewRequired);
  return {
    xTitle: `${input.service} payment received${review ? ' — review required' : ''}`,
    xBodyTitle: review ? 'Payment requires review' : 'Customer payment received',
    xBody1: review
      ? 'A customer payment was received, but the order changed during checkout. Review the payment and order before fulfilment.'
      : `A customer payment for ${escape(input.service.toLowerCase())} has been confirmed. Review the order and continue processing.`,
    xBody2: `<p>Customer: <strong>${escape(input.customerName || 'Not provided')}</strong><br>Email: ${escape(input.customerEmail || 'Not provided')}</p><p>Order / request: <strong>${escape(input.orderReference)}</strong><br>Payment reference: ${escape(input.paymentReference)}<br>Amount received: <strong>${escape(input.amount)}</strong></p>`,
    xButtonTitle: 'Open admin dashboard',
    xButtonLink: 'https://admin.sureimports.com/dashboard',
  };
}
