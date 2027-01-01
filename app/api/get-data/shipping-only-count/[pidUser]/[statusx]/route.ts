import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { shippingCustomerId } from '@/lib/shipping/customer';
import { getShippingOnlyStatusVariantsForFilter } from '@/lib/shippingOnlyStatus';
export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ pidUser: string; statusx: string }> },
) {
  const owner = shippingCustomerId(request);
  if (!owner)
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const { pidUser } = await ctx.params;
  if (pidUser !== owner)
    return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  try {
    const grouped = await prisma.shipping_only.groupBy({
        by: ['status'],
        where: { pidUser: owner },
        _count: { _all: true },
      }),
      counts = new Map(grouped.map((g) => [g.status, g._count._all]));
    const sum = (status: string) =>
      getShippingOnlyStatusVariantsForFilter(status).reduce(
        (n, key) => n + (counts.get(key) || 0),
        0,
      );
    return NextResponse.json(
      {
        requestReceivedOrder: sum('request-received'),
        productShippedOrder: sum('product-shipped'),
        productArrivedOrder: sum('product-arrived'),
        invoicedOrder: sum('invoiced'),
        paidOrder: sum('paid'),
        productDeliveredOrder: sum('product-delivered'),
        cancelledRequestOrder: sum('request-cancelled'),
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to load shipment counts.' },
      { status: 503 },
    );
  }
}
