import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { shippingCustomerId } from '@/lib/shipping/customer';
import { getShippingPresentation } from '@/lib/shippingPresentationServer';
import { getShippingOnlyStatusVariantsForFilter } from '@/lib/shippingOnlyStatus';
export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ pidUser: string; statusx: string }> },
) {
  const owner = shippingCustomerId(request);
  if (!owner)
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const { pidUser, statusx } = await ctx.params;
  if (pidUser !== owner)
    return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  try {
    const variants = getShippingOnlyStatusVariantsForFilter(statusx);
    if (statusx !== 'all' && !variants.length)
      return NextResponse.json(
        { error: 'Unknown shipment stage.' },
        { status: 400 },
      );
    const orders = await prisma.shipping_only.findMany({
      where: {
        pidUser: owner,
        ...(statusx === 'all' ? {} : { status: { in: variants } }),
      },
      select: {
        id: true,
        pidShippingOnly: true,
        pidUser: true,
        whatsappNumber: true,
        shippingName: true,
        shippingTo: true,
        grossWeight: true,
        trackingNumber: true,
        shippingPlan: true,
        expectedShipments: true,
        wantProductVerification: true,
        wantConsolidation: true,
        multipleSuppliers: true,
        description: true,
        status: true,
        createdAt: true,
      },
      orderBy: { id: 'desc' },
    });
    const presentation = await getShippingPresentation();
    return NextResponse.json(
      orders.map((order) => ({
        ...order,
        status:
          order.status === 'ready-to-ship' ? 'product-shipped' : order.status,
        shippingTo: presentation.country(order.shippingTo),
        shippingPlan: presentation.method(order.shippingPlan),
        shippingTimeline: presentation.timeline(
          order.shippingTo,
          order.shippingPlan,
        ),
      })),
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to load shipping requests.' },
      { status: 503 },
    );
  }
}
