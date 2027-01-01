import { WarehouseError } from '@/lib/warehouse/policy';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';
export async function GET() {
  return NextResponse.json(
    {
      responsex: {
        status: 'FAILED',
        message: 'Use the dashboard to remove a request.',
      },
    },
    { status: 405, headers: { Allow: 'DELETE' } },
  );
}
export async function DELETE(
  request: NextRequest,
  ctx: { params: Promise<{ pidUser: string; pidShippingOnly: string }> },
) {
  const reply = (message: string, status = 400) =>
    NextResponse.json(
      { responsex: { status: 'FAILED', message }, successx: false },
      { status },
    );
  if (
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    (request.headers.get('origin') &&
      request.headers.get('origin') !== new URL(request.url).origin)
  )
    return reply('Use your dashboard to remove a request.', 403);
  let actor;
  try {
    actor = verifyToken(request.cookies.get('token')?.value || '') as {
      pidUser?: string;
    } | null;
  } catch {
    return reply('Sign in to continue.', 401);
  }
  const { pidUser, pidShippingOnly } = await ctx.params;
  if (!actor?.pidUser || actor.pidUser !== pidUser)
    return reply('Sign in to your own account.', 403);
  try {
    await prisma.$transaction(async (tx) => {
      const [row] = await tx.$queryRaw<
        Array<{ pidUser: string; status: string }>
      >`SELECT pidUser,status FROM shipping_only WHERE pidShippingOnly=${pidShippingOnly} FOR UPDATE`;
      if (!row || row.pidUser !== actor!.pidUser)
        throw new WarehouseError('This request is unavailable.');
      if (row.status !== 'request-received')
        throw new WarehouseError(
          'This shipment is already being processed. Contact our team to discuss cancellation.',
        );
      const [workspace] = await tx.$queryRaw<
        Array<{ data: string }>
      >`SELECT data FROM warehouse_workspaces WHERE originKind='SHIPPING_ONLY' AND originId=${pidShippingOnly} FOR UPDATE`;
      if (workspace) {
        const doc = JSON.parse(workspace.data);
        if (doc.receipts?.length || doc.dispatches?.length)
          throw new WarehouseError(
            'Goods or shipping plans are already recorded. Contact our team to discuss cancellation.',
          );
      }
      // Keep the original request and any intake/audit records. Never delete another service's record.
      await tx.$executeRaw`UPDATE shipping_only SET status='request-cancelled',updatedAt=NOW(3) WHERE pidShippingOnly=${pidShippingOnly}`;
    });
    return NextResponse.json({
      responsex: { status: 'SUCCESS', message: 'Request cancelled.' },
      successx: true,
    });
  } catch (error) {
    return reply(
      error instanceof WarehouseError
        ? error.message
        : 'Unable to remove this request.',
      error instanceof WarehouseError ? error.status : 503,
    );
  }
}
