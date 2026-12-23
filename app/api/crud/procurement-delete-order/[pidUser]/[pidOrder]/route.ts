// app/api/upload/route.ts
import { createPrismaClient } from '@/lib/prisma';
import { random } from 'lodash';
import getFileExt from '@/app/utils/fileExt';
import fileFilter from '@/utils/fileFilter';
import randomGenerator from '@/lib/helpers/randomGenerator';
import { NextRequest, NextResponse } from 'next/server';
import { generateSlug } from '@/utils/slugGenerator';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireProcurementUser } from '@/lib/procurement/assistance';

const prisma = createPrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pidUser: string; pidOrder: string }> },
) {
  const { pidUser, pidOrder } = await params;
  const user = await requireProcurementUser();
  if (!user || user.pidUser !== pidUser) return NextResponse.json({ responsex: { message: 'Unauthorized', status: 'FAILED' }, successx: false }, { status: 401 });

  // const responsex = {
  //   message: 'TEST DELETE!!!!!!!!!!!!!------------------------------',
  //   status: 'SUCCESS',
  // };
  // return NextResponse.json(
  //   { responsex, successx: true, userx: null },
  //   { status: 200 },
  // );

  try {
    const deleteOrder = await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT pidOrder FROM orders WHERE pidOrder=${pidOrder} FOR UPDATE`;
      const payment = await tx.payments.findFirst({ where: { serviceID: pidOrder } });
      const checkouts = await tx.$queryRaw<{reference:string}[]>`SELECT reference FROM procurement_paystack_checkouts WHERE pidOrder=${pidOrder} AND status IN ('PENDING','PAID','REVIEW') LIMIT 1`;
      if (payment || checkouts.length) return { count: 0 };
      return tx.orders.updateMany({ where: { pidUser, pidOrder, status: 'saved', OR: [{ orderType: null }, { orderType: { notIn: ['PARTNER_PROCUREMENT', 'PARTNER_API'] } }] }, data: { status: 'cancelled-saved', updatedAt: new Date() } });
    });

    if (deleteOrder.count > 0) {
      //redirect("/dashboard/procurement");
      //revalidatePath('/dashboard/procurement');
      const responsex = {
        message: 'Order was successfully deleted!',
        status: 'SUCCESS',
      };
      return NextResponse.json(
        { responsex, successx: true, userx: null },
        { status: 200 },
      );
    } else {
      const responsex = {
        message: 'You are not allowed to delete this product',
        status: 'FAILED',
      };
      return NextResponse.json(
        { responsex, successx: true, userx: null },
        { status: 200 },
      );
    }
  } catch (error) {
    const responsex = {
      message: 'You are not allowed to delete this product',
      status: 'FAILED',
    };
    return NextResponse.json(
      { responsex, successx: true, userx: null },
      { status: 401 },
    );
  } finally {}
}
