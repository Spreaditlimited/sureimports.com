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
    const savedOrder: number = await prisma.pay_supplier.count({
      where: {
        pidUser: pidUser,
        status: 'saved',
      },
    });

    const paymentPendingOrder: number = await prisma.pay_supplier.count({
      where: {
        pidUser: pidUser,
        status: 'pending-payment',
      },
    });

    const paidSupplierOrder: number = await prisma.pay_supplier.count({
      where: {
        pidUser: pidUser,
        status: 'paid-supplier',
      },
    });

    const cancelledOrder: number = await prisma.pay_supplier.count({
      where: {
        pidUser: pidUser,
        status: 'cancelled',
      },
    });

    return NextResponse.json(
      {
        //savedOrder: savedOrder,
        savedOrder: savedOrder,
        paymentPendingOrder: paymentPendingOrder,
        paidSupplierOrder: paidSupplierOrder,
        cancelledOrder: cancelledOrder,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
