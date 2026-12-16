import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { currentUser } from '@/lib/auth/current-user';
import { resolvePublicAccount, sendPublicAccountSetupEmail } from '@/lib/auth/resolvePublicAccount';
import { sendMail } from '@/lib/mail';
import { prisma } from '@/lib/prisma';
import { shopOrigin } from '@/lib/shop/auth';
import { ShopError } from '@/lib/shop/policy';
import { getWholesaleCatalogue, getWholesalePricing } from '@/lib/shop/wholesale/catalogue';
import { CARTON_SIZE, summarizeCarton } from '@/lib/shop/wholesale/carton';
import { customerRequests, type CustomerLine } from '@/lib/shop/wholesale/requests';
import { enforceReportCheckoutRateLimit } from '@/lib/intelligence/reportCheckoutSecurity';
import sourceOffers from '@/lib/shop/wholesale/offers.json';
import { normalizeNigerianPhone } from '@/lib/wallet/phone';

const schema = z.object({
  requestKey: z.string().uuid(),
  name: z.string().trim().min(2).max(191),
  email: z.string().trim().email().max(191).transform(value => value.toLowerCase()),
  whatsappNumber: z.string().trim().min(10).max(24),
  lines: z.array(z.object({
    offerId: z.string().trim().min(1).max(24),
    color: z.string().max(80),
    quantity: z.number().int().min(1).max(CARTON_SIZE),
  })).min(1).max(CARTON_SIZE),
});

function escape(value: string) {
  return value.replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character] || character));
}

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ message: 'Sign in to view your wholesale requests.' }, { status: 401 });
  try {
    return NextResponse.json({ requests: await customerRequests(user.pidUser) });
  } catch (error) {
    if (error instanceof ShopError) return NextResponse.json({ message: error.message }, { status: error.status });
    console.error('Wholesale request list failed', error);
    return NextResponse.json({ message: 'Could not load wholesale requests.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    shopOrigin(request);
    const input = schema.parse(await request.json());
    const whatsappNumber = normalizeNigerianPhone(input.whatsappNumber);
    if (!whatsappNumber) return NextResponse.json({ message: 'Enter a valid Nigerian WhatsApp number.' }, { status: 400 });
    const user = await currentUser();
    if (user && user.userEmail.toLowerCase() !== input.email)
      return NextResponse.json({ message: 'Use the email address on your signed-in account.' }, { status: 400 });
    const rateLimit = await enforceReportCheckoutRateLimit({ request, email: `wholesale:${input.email}` });
    if (!rateLimit.allowed) return NextResponse.json({ message: 'Too many requests. Please try again later.' }, { status: 429 });

    const previous = await prisma.$queryRaw<Array<{id:string;requestNumber:string;pidUser:string;customerEmail:string}>>`
      SELECT id,requestNumber,pidUser,customerEmail FROM wholesale_carton_requests WHERE requestKey=${input.requestKey} LIMIT 1`;
    if (previous.length) {
      if (previous[0].customerEmail !== input.email || (user && previous[0].pidUser !== user.pidUser))
        return NextResponse.json({ message: 'Please restart your request.' }, { status: 409 });
      return NextResponse.json({ id: previous[0].id, requestNumber: previous[0].requestNumber });
    }

    const { offers } = await getWholesaleCatalogue();
    const summary = summarizeCarton(input.lines, offers);
    if (!summary.valid || summary.quantity !== CARTON_SIZE)
      return NextResponse.json({ message: 'Select exactly 20 valid phones and colours.' }, { status: 400 });
    const byId = new Map(offers.map(offer => [offer.offerId, offer]));
    const customerLines: CustomerLine[] = input.lines.map(line => {
      const offer = byId.get(line.offerId)!;
      return { ...line, model: offer.model, ramStorage: offer.ramStorage,
        unitNgn: offer.perPhoneNgn, totalNgn: offer.perPhoneNgn == null ? null : offer.perPhoneNgn * line.quantity };
    });
    const baseById = new Map(sourceOffers.map(offer => [offer.offerId, offer]));
    const overrides = await prisma.$queryRaw<Array<{offerId:string;publishedSupplierUsdOverride:string|null}>>`
      SELECT offerId,publishedSupplierUsdOverride FROM wholesale_phone_offers`;
    const overrideById = new Map(overrides.map(row => [row.offerId, row]));
    const pricing = await getWholesalePricing();
    const supplierSnapshot = input.lines.map(line => ({ ...line,
      supplierUsd: overrideById.get(line.offerId)?.publishedSupplierUsdOverride || baseById.get(line.offerId)!.supplierUsd,
      rateNgnPerUsd: pricing.rateNgnPerUsd, allowanceNgn: pricing.allowanceNgn,
      markupNgn: pricing.markupNgn,
    }));

    const id = randomUUID();
    const requestNumber = `WCR${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;
    const [firstName, ...lastName] = input.name.split(/\s+/);
    const account = await resolvePublicAccount({
      authenticatedPidUser: user?.pidUser,
      email: input.email, firstName, lastName: lastName.join(' '),
      phone: whatsappNumber, country: 'Nigeria', accountSetupKey: `wholesale:${id}`,
    });
    if (account.status === 'login_required')
      return NextResponse.json({ code: 'SIGN_IN_REQUIRED', message: 'Sign in to continue with this carton.' }, { status: 409 });

    await prisma.$transaction(async tx => {
      await tx.$executeRaw`
        INSERT INTO wholesale_carton_requests
          (id,requestNumber,requestKey,pidUser,customerName,customerEmail,whatsappNumber,
           selections,supplierSnapshot,indicativePhoneTotalNgn,status)
        VALUES (${id},${requestNumber},${input.requestKey},${account.user.pidUser},${input.name},
          ${input.email},${whatsappNumber},${JSON.stringify(customerLines)},
          ${JSON.stringify(supplierSnapshot)},${summary.totalNgn},'SUBMITTED')`;
      await tx.$executeRaw`
        INSERT INTO wholesale_carton_events (id,requestId,actorType,actorId,eventType,detail)
        VALUES (${randomUUID()},${id},'CUSTOMER',${account.user.pidUser},'SUBMITTED',
          ${JSON.stringify({ phoneCount: CARTON_SIZE })})`;
    });

    const failures: string[] = [];
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.sureimports.com').replace(/\/$/, '');
    if (account.createdNewAccount) {
      try { await sendPublicAccountSetupEmail({ user: account.user, context: 'your wholesale carton request' }); }
      catch (error) { failures.push('account setup'); console.error('Wholesale account setup email failed', { id, error }); }
    }
    try {
      await sendMail({ to: input.email, name: input.name, subject: `Wholesale carton request ${requestNumber} received`,
        body: `<p>We received your 20-phone carton request. We will check the model and colour mix, supplier availability and delivery before sending a final quote. No payment is due yet.</p>`,
        buttonTitle: 'View your request', buttonLink: `${siteUrl}/dashboard/orders?view=wholesale` });
    } catch (error) { failures.push('customer confirmation'); console.error('Wholesale customer email failed', { id, error }); }
    try {
      await sendMail({ to: process.env.NOTIFICATIONS_ADMIN_EMAIL || 'hello@sureimports.com', name: 'Sure Imports',
        subject: `New wholesale carton request ${requestNumber}`,
        body: `<p>${escape(input.name)} (${escape(input.email)}, ${escape(whatsappNumber)}) submitted a 20-phone carton request.</p><ul>${customerLines.map(line => `<li>${escape(line.model)} ${escape(line.ramStorage)} · ${line.quantity} · ${escape(line.color || 'Any available colour')}</li>`).join('')}</ul>`,
        buttonTitle: 'Review request', buttonLink: `https://admin.sureimports.com/dashboard/store/wholesale/requests/${id}` });
    } catch (error) { failures.push('admin alert'); console.error('Wholesale admin email failed', { id, error }); }
    if (failures.length) await prisma.$executeRaw`
      INSERT INTO wholesale_carton_events (id,requestId,actorType,eventType,detail)
      VALUES (${randomUUID()},${id},'SYSTEM','EMAIL_FAILED',${JSON.stringify({ failures })})`;

    return NextResponse.json({ id, requestNumber, accountSetupRequired: account.createdNewAccount,
      emailWarnings: failures.length ? failures : undefined }, { status: 201 });
  } catch (error) {
    if (error instanceof ShopError) return NextResponse.json({ message: error.message }, { status: error.status });
    if (error instanceof z.ZodError) return NextResponse.json({ message: 'Check your contact details, models, colours and quantities.' }, { status: 400 });
    console.error('Wholesale request creation failed', error);
    return NextResponse.json({ message: 'Could not save your request. Please try again.' }, { status: 503 });
  }
}
