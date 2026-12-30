import { readGroupBody } from '@/lib/group-buy/request-body';
import { z } from 'zod';
import { after } from 'next/server';
import { groupUser, failure } from '@/lib/group-buy/http';
import {
  suggest,
  support,
  reserve,
  cancelPurchase,
  jsonSafe,
} from '@/lib/group-buy/store';
import { initialize, verify, simulate } from '@/lib/group-buy/payments';
import { deliverGroupBuyEmails } from '@/lib/group-buy/delivery';
import { GroupBuyError } from '@/lib/group-buy/policy';
export const dynamic = 'force-dynamic';
export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string }> },
) {
  try {
    const user = await groupUser(request),
      { action } = await params;
    const body = await readGroupBody(request);
    let result: unknown;
    if (action === 'suggest') result = await suggest(user.pidUser, body);
    else if (action === 'support') {
      const v = z
        .object({
          id: z.string().uuid(),
          quantity: z.number().int().min(0).max(1000000),
        })
        .parse(body);
      result = await support(user.pidUser, v.id, v.quantity);
    } else if (action === 'checkout') {
      const purchase = await reserve(user.pidUser, body);
      result = await initialize(
        purchase.reference,
        user.pidUser,
        new URL(request.url).origin,
      );
    } else if (action === 'resume') {
      const v = z
        .object({ reference: z.string().regex(/^GB_[a-f0-9-]{36}$/) })
        .parse(body);
      result = await initialize(
        v.reference,
        user.pidUser,
        new URL(request.url).origin,
      );
    } else if (action === 'verify' || action === 'simulate') {
      const v = z
        .object({ reference: z.string().regex(/^GB_[a-f0-9-]{36}$/) })
        .parse(body);
      result =
        action === 'simulate'
          ? await simulate(v.reference, user.pidUser)
          : await verify(v.reference, user.pidUser);
    } else if (action === 'cancel')
      result = await cancelPurchase(
        user.pidUser,
        z.string().uuid().parse(body.id),
      );
    else throw new GroupBuyError('Action not found.', 404);
    after(() => deliverGroupBuyEmails());
    return Response.json(
      { ok: true, data: jsonSafe(result || {}) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return failure(error);
  }
}
