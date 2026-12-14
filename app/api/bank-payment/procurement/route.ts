import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import xMail from '@/lib/email/xMail2';
import { getProcurementOrderLifecycle } from '@/lib/procurement/orderLifecycle';
import { procurementMinimumOrderMessage } from '@/lib/procurement/minimumOrder';
import { checkAuth } from '@/lib/auth/checkAuth';
import { readBankTransferQuote } from '@/lib/procurement/bankQuote';
import { bankMatchesDestination } from '@/lib/procurement/destinationPolicy';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const auth = await checkAuth();
    if (!auth || auth.pidUser !== formData.get('pidUser')) return NextResponse.json({ statusx: 'ACTION_FAILED', message: 'Please sign in again.' }, { status: 401 });
    const pidUser = String(formData.get('pidUser') || '');
    const email = String(formData.get('userEmail') || '');
    const pidBankPayment = String(formData.get('pidBankPayment') || '');
    const requestedUsdAmount = Number(formData.get('amount') || 0);
    const requestedNairaAmount = Number(formData.get('amountNaira') || 0);
    const bank = String(formData.get('bank') || '');
    const depositor = String(formData.get('depositor') || '').trim();
    const serviceID = String(formData.get('serviceID') || '');
    const serviceDescription = String(
      formData.get('serviceDescription') ||
        'Pay for General Procurement Service',
    );

    if (!pidUser || !email || !serviceID || !pidBankPayment) {
      return NextResponse.json(
        { statusx: 'ACTION_FAILED', message: 'Missing payment details.' },
        { status: 400 },
      );
    }

    if (!bank || !depositor) {
      return NextResponse.json(
        {
          statusx: 'EMPTY_BANK_PAYMENT_DETAILS',
          message: 'Bank payment details cannot be empty',
        },
        { status: 400 },
      );
    }

    const user = await prisma.users.findFirst({
      where: { pidUser, userEmail: email },
    });
    if (!user) {
      return NextResponse.json(
        {
          statusx: 'ACTION_FAILED',
          message:
            'Action failed. You may need to sign in again or contact support.',
        },
        { status: 401 },
      );
    }

    let lifecycle;
    try {
      lifecycle = await getProcurementOrderLifecycle(serviceID, pidUser);
    } catch {
      return NextResponse.json(
        { statusx: 'ACTION_FAILED', message: 'Order not found.' },
        { status: 404 },
      );
    }

    if (lifecycle.deviceShipping.unclassified > 0) return NextResponse.json({ statusx: 'ACTION_FAILED', message: 'Edit each product and confirm Phone, Laptop or Other goods before paying.' }, { status: 400 });
    if (!lifecycle.payment.isPayable) {
      return NextResponse.json(
        { statusx: 'ACTION_FAILED', message: 'This order has no payment due.' },
        { status: 400 },
      );
    }

    const currentStatus = String(lifecycle.order.status || '');
    const expectedAmount = lifecycle.payment.due;
    const expectedCurrency = lifecycle.payment.currency;
    const banks = await prisma.$queryRaw<{ country: string; currency: string }[]>`SELECT country, currency FROM invoice_bank_accounts WHERE pidBankAccount = ${bank} AND status = 'ACTIVE' LIMIT 1`;
    if (!banks[0] || !bankMatchesDestination(banks[0], lifecycle.destinationCountry)) return NextResponse.json({ statusx: 'ACTION_FAILED', message: 'This bank is not available for your order destination.' }, { status: 400 });
    let transfer;
    try {
      transfer = readBankTransferQuote(String(formData.get('transferQuote') || ''));
      if (transfer.pidOrder !== serviceID || transfer.pidUser !== pidUser || transfer.bankId !== bank || transfer.currency !== banks[0].currency || Math.abs(transfer.usdAmount - lifecycle.payment.dueUsd) > 0.01) throw new Error('Quote mismatch');
    } catch { return NextResponse.json({ statusx: 'ACTION_FAILED', message: 'Your bank-transfer quote expired or the order changed. Refresh the transfer page. If you already transferred funds, contact support before making another payment.' }, { status: 409 }); }
    const transferDetails = JSON.stringify({ currency: transfer.currency, amount: transfer.amount, gbpPerUsd: transfer.gbpPerUsd });
    const requestedAmount =
      expectedCurrency === 'NGN' ? requestedNairaAmount : requestedUsdAmount;

    if (
      !Number.isFinite(requestedAmount) ||
      Math.abs(requestedAmount - expectedAmount) > 0.01
    ) {
      return NextResponse.json(
        {
          statusx: 'ORDER_AMOUNT_CHANGED',
          message:
            'The order amount changed. Return to the order, refresh it and try again.',
        },
        { status: 409 },
      );
    }

    if (
      currentStatus === 'saved' &&
      expectedCurrency === 'NGN' &&
      expectedAmount < lifecycle.payment.minimumOrderNgn
    ) {
      return NextResponse.json(
        {
          statusx: 'MINIMUM_ORDER_AMOUNT',
          message: procurementMinimumOrderMessage(
            lifecycle.payment.minimumOrderNgn,
          ),
        },
        { status: 400 },
      );
    }
    if (
      currentStatus === 'saved' &&
      expectedCurrency === 'USD' &&
      expectedAmount < 200
    ) {
      return NextResponse.json(
        {
          statusx: 'MINIMUM_ORDER_AMOUNT',
          message:
            'We cannot process orders below $200 for this destination. Please edit your order before paying.',
        },
        { status: 400 },
      );
    }
    if (
      currentStatus === 'saved' &&
      expectedCurrency === 'USD' &&
      lifecycle.totalMeasurement < 10
    ) {
      return NextResponse.json(
        {
          statusx: 'MINIMUM_ORDER_AMOUNT',
          message:
            'We cannot ship orders below 10kg to this destination. Please edit your order before paying.',
        },
        { status: 400 },
      );
    }

    const pendingStatus =
      currentStatus === 'pay-for-shipping'
        ? 'bank-pending-shipping-orders'
        : currentStatus === 'saved' || currentStatus === 'on-hold'
          ? 'bank-pending-saved-orders'
          : '';
    if (!pendingStatus) {
      return NextResponse.json(
        {
          statusx: 'ACTION_FAILED',
          message: 'This order is not awaiting a bank payment.',
        },
        { status: 409 },
      );
    }

    const shouldFreezeEstimate = currentStatus !== 'pay-for-shipping';
    const canonicalBankPayment = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.orders.updateMany({
        where: { pidUser, pidOrder: serviceID, status: currentStatus },
        data: {
          shippingAddress: lifecycle.usesDefaultPickup
            ? lifecycle.deliveryAddress
            : undefined,
          orderTotalCostOld: lifecycle.order.orderTotalCost,
          orderWeightOld: lifecycle.order.orderWeight,
          orderShippingCostOld: lifecycle.order.orderShippingCost,
          orderTotalCost: shouldFreezeEstimate
            ? lifecycle.snapshot.orderTotalCost
            : undefined,
          orderWeight: shouldFreezeEstimate
            ? lifecycle.snapshot.orderWeight
            : undefined,
          orderShippingCost: shouldFreezeEstimate
            ? lifecycle.snapshot.orderShippingCost
            : undefined,
          vat: shouldFreezeEstimate ? lifecycle.snapshot.vat : undefined,
          serviceCharge: shouldFreezeEstimate
            ? lifecycle.snapshot.serviceCharge
            : undefined,
          exchangeRate1: shouldFreezeEstimate
            ? lifecycle.snapshot.exchangeRate1
            : undefined,
          exchangeRate2: shouldFreezeEstimate
            ? lifecycle.snapshot.exchangeRate2
            : undefined,
          exchangeRate3: shouldFreezeEstimate
            ? lifecycle.snapshot.exchangeRate3
            : undefined,
          devicePhoneRateNgn: shouldFreezeEstimate ? lifecycle.snapshot.devicePhoneRateNgn : undefined,
          deviceLaptopRateNgn: shouldFreezeEstimate ? lifecycle.snapshot.deviceLaptopRateNgn : undefined,
          productPricingVersion: shouldFreezeEstimate ? lifecycle.snapshot.productPricingVersion : undefined,
          status: pendingStatus,
          updatedAt: new Date(),
        },
      });
      if (updatedOrder.count !== 1) {
        throw new Error('Order status changed while payment was submitted.');
      }

      const existingPending = await tx.bank_payment.findFirst({
        where: {
          pidOrder: serviceID,
          serviceType: pendingStatus,
          bankStatus: 'PENDING',
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      });

      if (existingPending) {
        await tx.bank_payment.updateMany({
          where: {
            pidOrder: serviceID,
            serviceType: pendingStatus,
            bankStatus: 'PENDING',
            id: { not: existingPending.id },
          },
          data: {
            bankStatus: 'SUPERSEDED',
            status: 'SUPERSEDED',
            updatedAt: new Date(),
          },
        });
        return tx.bank_payment.update({
          where: { id: existingPending.id },
          data: {
            pidUser,
            pidBank: bank,
            amount: String(expectedAmount),
            currency: expectedCurrency,
            depositorName: depositor,
            trxNumber: existingPending.pidBankPayment,
            bankStatus: 'PENDING',
            status: 'PENDING',
            ext1: `${serviceDescription.slice(0, 95)} — Transfer ${transfer.currency} ${transfer.amount.toFixed(2)}`,
            ext2: transferDetails,
            updatedAt: new Date(),
          },
        });
      }

      return tx.bank_payment.create({
        data: {
          pidUser,
          pidOrder: serviceID,
          pidBankPayment,
          pidBank: bank,
          amount: String(expectedAmount),
          currency: expectedCurrency,
          depositorName: depositor,
          trxNumber: pidBankPayment,
          serviceType: pendingStatus,
          bankStatus: 'PENDING',
          status: 'PENDING',
          ext1: `${serviceDescription.slice(0, 95)} — Transfer ${transfer.currency} ${transfer.amount.toFixed(2)}`,
          ext2: transferDetails,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    });

    try {
      await xMail({
        xEmail: email,
        xTitle: 'Bank payment verification pending',
        xBodyTitle: 'Payment Pending Verification',
        xBody1: `Dear ${user.userFirstname || 'Customer'},<br />Thank you for making a bank payment to the Procurement service with ID: <b>${serviceID}</b>.<br />Your payment is currently being verified by our team. You may check your dashboard for progress.<br /><br />Best regards,<br /><br /><b>- SureImports Processing Team</b><br />`,
        xBody2: '',
        xButtonTitle: '',
        xButtonLink: '',
      });
    } catch (error) {
      console.error('Failed to send bank payment email:', error);
    }

    return NextResponse.json(
      {
        statusx: 'SUCCESS',
        message: 'Bank details uploaded successfully!',
        pidBankPayment: canonicalBankPayment.pidBankPayment,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Procurement bank payment submission failed:', error);
    return NextResponse.json(
      {
        statusx: 'ACTION_FAILED',
        message: 'Unable to submit bank payment details right now.',
      },
      { status: 500 },
    );
  }
}
