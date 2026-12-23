import { timingSafeEqual, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { ShopError } from '@/lib/shop/policy';
import {
  partnerService,
  PartnerServiceError,
} from '@/lib/partner-services/service';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  const requestId = randomUUID();
  try {
    const expected = process.env.SUREIMPORTS_PARTNER_SERVICE_TOKEN,
      actual = request.headers.get('authorization')?.replace(/^Bearer /, '');
    if (
      process.env.PARTNER_SERVICE_ENABLED !== '1' ||
      !expected ||
      !actual ||
      Buffer.byteLength(actual) !== Buffer.byteLength(expected) ||
      !timingSafeEqual(Buffer.from(actual), Buffer.from(expected))
    )
      return Response.json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: 'A trusted service connection is required.',
            requestId,
          },
        },
        { status: 401 },
      );
    const text = await request.text();
    if (Buffer.byteLength(text) > 65536)
      return Response.json(
        {
          error: {
            code: 'BODY_TOO_LARGE',
            message: 'The request exceeds 64 KiB.',
            requestId,
          },
        },
        { status: 413 },
      );
    const body = z
      .object({
        operation: z.enum([
          'verify-customer',
          'products',
          'shipping-plans',
          'quote',
          'read',
          'submit',
          'payment',
        ]),
        input: z.unknown(),
      })
      .strict()
      .parse(JSON.parse(text));
    return Response.json(
      { data: await partnerService(body.operation, body.input) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    const known = error instanceof PartnerServiceError,
      shop = error instanceof ShopError,
      status = known
        ? error.status
        : shop
          ? error.status
          : error instanceof z.ZodError
            ? 422
            : 503;
    if (!known)
      console.error('Partner service request failed', {
        requestId,
        name: error instanceof Error ? error.name : 'unknown',
      });
    return Response.json(
      {
        error: {
          code: known
            ? error.code
            : shop
              ? 'PRODUCT_OR_CHECKOUT_CONFLICT'
              : status === 422
                ? 'VALIDATION_ERROR'
                : 'SERVICE_UNAVAILABLE',
          message:
            known || shop
              ? error.message
              : status === 422
                ? 'Check the service request fields.'
                : 'The service request needs checking. Retry the same reference.',
          requestId,
        },
      },
      { status, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
