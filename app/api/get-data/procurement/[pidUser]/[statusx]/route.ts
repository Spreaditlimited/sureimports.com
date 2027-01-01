import { requireProcurementUser } from '@/lib/procurement/assistance';
import { prisma } from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pidUser: string; statusx: string }> },
) {
  try {
    const { pidUser, statusx } = await params;
    const actor = await requireProcurementUser();
    if (!actor)
      return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
    if (actor.pidUser !== pidUser)
      return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
    const orders = await prisma.orders.findMany({
      where: {
        pidUser: pidUser,
        status:
          statusx === 'pay-for-shipping'
            ? { in: ['pay-for-shipping', 'warehouse-balance-due'] }
            : statusx,
      },
      select: {
        id: true,
        pidOrder: true,
        pidUser: true,
        orderName: true,
        destinationCountry: true,
        currencyType: true,
        shippingPlan: true,
        orderCategory: true,
        shippingAddress: true,
        status: true,
        createdAt: true,
      },
      orderBy: [
        { id: 'asc' },
        //{ createdAt: 'asc' },
      ],
    });

    if (!orders) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const shippingPlanIds = Array.from(
      new Set(
        orders
          .map((order) => order.shippingPlan)
          .filter((value): value is string => Boolean(value)),
      ),
    );

    const planRecords = await prisma.shippingplan.findMany({
      where: {
        pidShippingPlan: {
          in: shippingPlanIds,
        },
      },
      select: {
        pidShippingPlan: true,
        shippingPlanName: true,
      },
    });

    const planNameById = new Map(
      planRecords.map((plan) => [plan.pidShippingPlan, plan.shippingPlanName]),
    );

    const formatPlanLabel = (value: string) => value.replace(/_/g, ' ').trim();

    const normalizedOrders = orders.map((order) => {
      const planName = planNameById.get(order.shippingPlan || '') || '';
      return {
        ...order,
        shippingPlan: formatPlanLabel(planName),
      };
    });

    return NextResponse.json(normalizedOrders);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 },
    );
  }
}
