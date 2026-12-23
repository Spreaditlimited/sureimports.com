// app/api/upload/route.ts
import { createPrismaClient } from '@/lib/prisma';
import { random } from 'lodash';
import getFileExt from '@/app/utils/fileExt';
import fileFilter from '@/utils/fileFilter';
import randomGenerator from '@/lib/helpers/randomGenerator';
import { NextRequest, NextResponse } from 'next/server';
import { generateSlug } from '@/utils/slugGenerator';
import { requireProcurementUser } from '@/lib/procurement/assistance';

const prisma = createPrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pidUser: string; pidProduct: string }> },
) {
  try {
    const { pidUser, pidProduct } = await params;
    const user = await requireProcurementUser();
    if (!user || user.pidUser !== pidUser) return NextResponse.json({ responsex: { message: 'Unauthorized', status: 'FAILED' }, successx: false }, { status: 401 });
    const deletedProduct = await prisma.products.deleteMany({
      where: {
        pidUser: pidUser,
        pidProduct: pidProduct,
        orders: {
          OR: [{ orderType: null }, { orderType: { notIn: ['PARTNER_PROCUREMENT', 'PARTNER_API'] } }],
          status: { in: ['saved', 'on-hold'] },
        },
      },
    });

    if (deletedProduct.count > 0) {
      const responsex = {
        message: 'Product was successfully deleted!',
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
    // return NextResponse.json(
    //   { error: 'Failed to fetch user' },
    //   { status: 500 },
    // );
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
