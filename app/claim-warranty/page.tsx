import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShieldCheck, ClipboardList, Truck } from 'lucide-react';
import { warrantyEnabled } from '@/lib/warranty/http';
import { currentUser } from '@/lib/auth/current-user';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Claim warranty | Sure Imports',
  description:
    'Report a fault with a retail phone or laptop purchased from Sure Imports and track your warranty claim.',
  robots: { index: false, follow: false },
};
export default async function ClaimWarranty() {
  if (!warrantyEnabled()) notFound();
  const user = await currentUser();
  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="mb-4 text-sm font-semibold text-primary">
          SURE IMPORTS CARE
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          Let’s take care of your device.
        </h1>
        <p className="mt-5 text-base leading-7 text-muted-foreground">
          Report a fault with your retail phone or laptop, share the details and
          follow your claim from review to resolution.
        </p>
        <div className="my-8 grid gap-4 sm:grid-cols-3">
          {[
            [
              ShieldCheck,
              'Start with your purchase',
              'Have your order reference or Sure Imports invoice ready.',
            ],
            [
              ClipboardList,
              'Tell us about the fault',
              'Photos and troubleshooting details help our team assess the issue.',
            ],
            [
              Truck,
              'Follow the next steps',
              'Wait for approved return and collection instructions.',
            ],
          ].map(([Icon, title, body]) => {
            const Symbol = Icon as typeof ShieldCheck;
            return (
              <section key={String(title)} data-si-card="" className="p-5">
                <Symbol className="mb-4 text-primary" size={24} />
                <h2 className="font-semibold">{String(title)}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {String(body)}
                </p>
              </section>
            );
          })}
        </div>
        <div data-si-notice="info">
          <p>
            Eligible devices may be sent to China for repair or replacement. Any
            customer-paid shipping or applicable fees will be itemised for
            agreement. Submission does not approve a return; do not send your
            device until the team confirms instructions.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href={
              user
                ? '/dashboard/warranty'
                : '/auth/login?next=%2Fdashboard%2Fwarranty'
            }
            className="si-button si-button-default si-button-primary inline-flex items-center justify-center border px-5 py-3"
          >
            {user ? 'Open warranty claims' : 'Sign in to start a claim'}
          </Link>
          <Link
            href="/contact-us#contact-options"
            className="si-button si-button-default si-button-outline inline-flex items-center justify-center border px-5 py-3"
          >
            Contact our team
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Used guest checkout? Sign in with the account created for your
          purchase, or ask our team to help verify your invoice.
        </p>
      </div>
    </main>
  );
}
