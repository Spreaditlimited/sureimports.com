import { createHash, randomUUID } from 'node:crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { resolvePublicAccount } from '@/lib/auth/resolvePublicAccount';
import { normalizeAccountCountry } from '@/lib/features/country';
import { validPublicName } from '@/lib/security/publicFormPolicy';
import { cleanExpectedProducts } from '@/lib/warehouse/parcels';
import { parseShippingIntake } from '@/lib/warehouse/intake';
import { WarehouseError } from '@/lib/warehouse/policy';
import { warehouseEvent, type WarehouseRow } from '@/lib/warehouse/store';
import { createShippingRequestInTransaction } from './createShippingRequest';
const text = (max: number) => z.string().trim().max(max);
const schema = z.object({
  requestKey: z.string().uuid().optional(),
  account: z
    .object({
      firstName: text(80)
        .min(1)
        .refine((v) => validPublicName(v, true)),
      lastName: text(80)
        .optional()
        .default('')
        .refine((v) => validPublicName(v)),
      email: text(254)
        .email()
        .transform((v) => v.toLowerCase()),
      phone: text(64).optional(),
      country: text(100)
        .optional()
        .refine(
          (v) => !v || !!normalizeAccountCountry(v),
          'Choose your country of residence.',
        ),
    })
    .optional(),
  request: z.object({
    shippingName: text(191).min(1),
    shippingTo: text(100).min(1),
    shippingPlan: text(100).min(1),
    grossWeight: text(30).min(1),
    whatsappNumber: text(64).min(8),
    expectedProducts: z
      .array(
        z.object({
          name: text(240).min(1),
          quantity: text(30).min(1),
          info: text(2000).optional().default(''),
        }),
      )
      .min(1)
      .max(100),
    expectedShipments: text(2000).optional().default(''),
    shippingPreference: text(20).optional(),
    shippingPreferenceNotes: text(2000).optional(),
    wantProductVerification: z.boolean().optional(),
    wantConsolidation: z.boolean().optional(),
    multipleSuppliers: z.boolean().optional(),
  }),
});
export type PublicShippingInput = z.infer<typeof schema>;
export function publicShippingInput(body: unknown): PublicShippingInput {
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    throw new WarehouseError(
      'Check your contact details, shipment and expected products. ' +
        (parsed.error.issues[0]?.message || ''),
      400,
    );
  cleanExpectedProducts(parsed.data.request.expectedProducts, randomUUID);
  parseShippingIntake(
    parsed.data.request.shippingPreference,
    parsed.data.request.shippingPreferenceNotes,
  );
  const raw = parsed.data.request.whatsappNumber;
  if (!/^[+\d\s().\-]+$/.test(raw))
    throw new WarehouseError(
      'Enter a valid WhatsApp number with its country code.',
      400,
    );
  let phone = raw.replace(/[\s().-]/g, '').replace(/^00/, '+');
  if (/^0[789]\d{9}$/.test(phone)) phone = '+234' + phone.slice(1);
  else if (!phone.startsWith('+')) phone = '+' + phone;
  phone = phone.replace(/^\+2340(\d{10})$/, '+234$1');
  if (!/^\+[1-9]\d{7,14}$/.test(phone))
    throw new WarehouseError(
      'Enter a valid WhatsApp number with its country code.',
      400,
    );
  parsed.data.request.whatsappNumber = phone;
  return parsed.data;
}
export async function savePublicShippingRequest(
  db: PrismaClient,
  input: PublicShippingInput,
  authenticatedPidUser: string | null,
  request?: NextRequest,
) {
  if (!authenticatedPidUser && !input.account?.email)
    throw new WarehouseError(
      'Enter your contact details to save this shipment.',
      400,
    );
  const requestKey = input.requestKey || randomUUID();
  try {
    return await db.$transaction(
      async (tx) => {
        if (
          authenticatedPidUser &&
          !(await tx.users.findUnique({
            where: { pidUser: authenticatedPidUser },
            select: { pidUser: true },
          }))
        )
          return { status: 'login_required' as const };
        const account = await resolvePublicAccount({
          authenticatedPidUser,
          email: input.account?.email || '',
          firstName: input.account?.firstName,
          lastName: input.account?.lastName,
          phone: input.request.whatsappNumber,
          country: normalizeAccountCountry(input.account?.country) || undefined,
          attributionRequest: request,
          accountSetupKey: 'shipping_only:' + requestKey,
          accountClient: tx,
          deferAccountEffects: true,
        });
        if (account.status === 'login_required')
          return { status: 'login_required' as const };
        const { user, createdNewAccount } = account;
        if (user.userStatus && user.userStatus !== 'AL1')
          throw new WarehouseError(
            'This account cannot submit a shipment. Please contact support.',
            403,
          );
        await tx.$queryRaw`SELECT pidUser FROM users WHERE pidUser=${user.pidUser} FOR UPDATE`;
        const reference =
          'SL' +
          createHash('sha256')
            .update(user.pidUser + ':' + requestKey)
            .digest('hex')
            .slice(0, 26)
            .toUpperCase();
        const fingerprint = createHash('sha256')
          .update(JSON.stringify(input.request))
          .digest('hex');
        const previous = await tx.shipping_only.findUnique({
          where: { pidShippingOnly: reference },
        });
        if (previous) {
          const [workspace] = await tx.$queryRaw<
            Array<{ id: string; data: string }>
          >`SELECT id,data FROM warehouse_workspaces WHERE originKind='SHIPPING_ONLY' AND originId=${reference}`;
          if (
            previous.pidUser !== user.pidUser ||
            !workspace ||
            JSON.parse(workspace.data).publicRequestFingerprint !== fingerprint
          )
            throw new WarehouseError(
              'This request was already saved. Open its dashboard record, or start a new request for different goods.',
            );
          return {
            status: 'ready' as const,
            user,
            createdNewAccount: false,
            created: false,
            reference,
            workspaceId: workspace.id,
          };
        }
        const shipment = await createShippingRequestInTransaction(tx, {
          ...input.request,
          reference,
          pidUser: user.pidUser,
          trackingNumber: '',
          description:
            input.request.expectedShipments ||
            'See the expected product list in the warehouse record.',
        });
        const [workspace] = await tx.$queryRaw<
          WarehouseRow[]
        >`SELECT * FROM warehouse_workspaces WHERE originKind='SHIPPING_ONLY' AND originId=${shipment.shippingRequest.pidShippingOnly} FOR UPDATE`;
        const document = JSON.parse(workspace.data);
        document.publicRequestFingerprint = fingerprint;
        await tx.$executeRaw`UPDATE warehouse_workspaces SET data=${JSON.stringify(document)} WHERE id=${workspace.id}`;
        if (createdNewAccount)
          await warehouseEvent(
            tx,
            workspace,
            { id: 'public-shipping', kind: 'SYSTEM' },
            0,
            'account_setup',
            'Account password-setup email queued for this shipping request.',
            {},
            false,
            true,
            false,
          );
        return {
          status: 'ready' as const,
          user,
          createdNewAccount,
          created: true,
          reference,
          workspaceId: workspace.id,
        };
      },
      { timeout: 20000 },
    );
  } catch (error) {
    // A concurrent guest may have created the email first. It must never grant us that account's session.
    if (
      !authenticatedPidUser &&
      input.account?.email &&
      ((error instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2002', 'P2034'].includes(error.code)) ||
        (error as Error).message ===
          'Unable to create a unique Sure Imports account.')
    ) {
      if (
        await db.users.findUnique({
          where: { userEmail: input.account.email },
          select: { pidUser: true },
        })
      )
        return { status: 'login_required' as const };
    }
    throw error;
  }
}
