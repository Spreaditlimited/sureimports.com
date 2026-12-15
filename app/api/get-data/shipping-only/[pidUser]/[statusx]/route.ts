import { getShippingPresentation } from '@/lib/shippingPresentationServer';
// app/api/upload/route.ts
import { createPrismaClient } from '@/lib/prisma';
import { random } from 'lodash';
import getFileExt from '@/app/utils/fileExt';
import fileFilter from '@/utils/fileFilter';
import randomGenerator from '@/lib/helpers/randomGenerator';
import { NextRequest, NextResponse } from 'next/server';
import { generateSlug } from '@/utils/slugGenerator';

const prisma = createPrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pidUser: string; statusx: string }> },
) {
  try {
    const { pidUser, statusx } = await params;
    const whereFilter =
      statusx === 'all'
        ? { pidUser: pidUser }
        : statusx === 'product-shipped'
          ? {
              pidUser: pidUser,
              status: { in: ['product-shipped', 'ready-to-ship'] },
            }
          : {
              pidUser: pidUser,
              status: statusx,
            };

    const orders = await prisma.shipping_only.findMany({
      where: whereFilter,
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
        wantProductVerification: true,
        wantConsolidation: true,
        multipleSuppliers: true,
        description: true,
        status: true,
        createdAt: true,
      },
      orderBy: [
        { id: 'desc' },
        //{ createdAt: 'asc' },
      ],
    });

    if (!orders) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const presentation = await getShippingPresentation();
    const ordersWithDisplayPlan = orders.map(order => ({
      ...order,
      status: order.status === 'ready-to-ship' ? 'product-shipped' : order.status,
      shippingTo: presentation.country(order.shippingTo),
      shippingPlan: presentation.method(order.shippingPlan),
      shippingTimeline: presentation.timeline(order.shippingTo, order.shippingPlan),
    }));

    return NextResponse.json(ordersWithDisplayPlan);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
