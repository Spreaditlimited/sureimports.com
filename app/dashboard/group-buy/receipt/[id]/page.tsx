import styles from '@/components/group-buy/receipt.module.css';
import { currentUser } from '@/lib/auth/current-user';
import { prisma } from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import { money } from '@/lib/group-buy/policy';
import { PrintReceipt } from '@/components/group-buy/Actions';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Group Buy receipt',
  robots: { index: false, follow: false },
};
export default async function Receipt({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect('/auth/login');
  const [p] = await prisma.$queryRaw<
    any[]
  >`SELECT p.*,c.title FROM group_buy_purchases p JOIN group_buy_campaigns c ON c.id=p.campaignId WHERE p.id=${(await params).id} AND p.pidUser=${user.pidUser} AND p.paidAt IS NOT NULL`;
  if (!p) notFound();
  return (
    <main
      className={
        styles.receipt +
        ' mx-auto my-8 max-w-3xl rounded-2xl bg-card p-6 text-foreground sm:p-10'
      }
    >
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <img
            src="/images/svg-logo.svg"
            alt="Sure Imports"
            className="h-auto max-h-14 w-48 object-contain object-left"
          />
          <p className="mt-4 text-sm text-muted-foreground">
            Sure Importers Limited
            <br />
            Group Buy payment receipt
          </p>
        </div>
        <PrintReceipt />
      </header>
      <h1 className="mt-10 text-3xl font-semibold">Payment received</h1>
      <p className="mt-3 break-all text-sm">
        {p.reference}
        <br />
        {new Date(p.paidAt).toLocaleString('en-GB', {
          timeZone: 'Africa/Lagos',
        })}{' '}
        WAT
      </p>
      <div className="my-8 border-y py-6">
        <h2 className="text-xl font-semibold">{p.title}</h2>
        <p className="mt-3">
          {p.variant} · {p.quantity} {p.quantity === 1 ? 'unit' : 'units'} ×{' '}
          {money(p.unitPriceMinor)}
        </p>
        <p className="mt-5 text-3xl font-semibold">
          {money(p.amountMinor)} NGN
        </p>
      </div>
      <p className="text-sm leading-7 text-muted-foreground">
        Paid by {user.userEmail}. This receipt confirms the payment, not
        delivery. The price includes the products, shipping and clearing to Sure
        Imports’ Lagos office. Onward delivery is quoted and paid separately. A
        campaign that misses its target qualifies for a full refund.
      </p>
      {p.refundId && (
        <p className="mt-4 font-medium">
          A refund entitlement has been recorded for this purchase. Check
          Refunds for settlement status.
        </p>
      )}
      <footer className="mt-10 text-sm text-muted-foreground">
        sureimports.com · hello@sureimports.com
      </footer>
    </main>
  );
}
