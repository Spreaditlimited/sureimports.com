//'use client';
import React, { useState } from 'react';
import { createPrismaClient } from '@/lib/prisma';
import RefundsTable from './components/RefundsTable';
import { Metadata } from 'next';
import { checkAuth } from '@/lib/auth/checkAuth';
import { getUser } from '@/lib/auth/auth';
import { notFound, redirect } from 'next/navigation';

const prisma = createPrismaClient();

let titlex = 'Dashboard: Refunds';
let descriptionx =
  'Import from China. We guarantee the quality and accuracy of every product we source for you from China.';
export const metadata: Metadata = {
  title: titlex,
  description: descriptionx,
  openGraph: {
    title: titlex,
    description: descriptionx,
    images: [
      {
        url: 'https://www.sureimports.com/images/svg-logo-white.svg',
        width: 1200,
        height: 630,
        alt: 'Sure Imports',
      },
    ],
  },
};

export default async function RefundRecordsPage() {
  // const Page = async ({
  //   searchParams,
  // }: {
  //   searchParams: Promise<{ status?: string }>;
  // }) => {

  //     const { status } = await searchParams;

  //     if (!status) {
  //       notFound();
  //     }

  // Check if the user is authenticated
  // const check = await checkAuth();
  // if (!check) {
  //   redirect('/auth/login');
  // }
  const user = (await getUser()) as any;

  const records: any = await prisma.refund_records.findMany({
    where: {
      pidUser: user.pidUser,
      //refundStatus: status,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  //const records = await getRefundRecords();

  return (
    <>
      <div className="si-workspace-plain">
        <div className="flex flex-col pl-6 pt-6 text-[28px] font-bold text-slate-800 dark:text-white lg:flex-row lg:items-center lg:gap-3">
          Refunds
          <span className="text-base font-normal text-slate-800 dark:text-slate-400">
            (Refund Transactions)
          </span>
        </div>

        <div className="container mx-auto p-4">
          <RefundsTable records={records} />
        </div>
      </div>
    </>
  );
}

//export default Page;
