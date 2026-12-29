import Link from 'next/link';
import { currentUser } from '@/lib/auth/current-user';
import { prisma } from '@/lib/prisma';
import { trainingToken } from '@/lib/training/tokens';
import { sessionLabel } from '@/lib/training/policy';
import { Button } from '@/components/ui/button';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'My training',
  robots: { index: false, follow: false },
};
export default async function MyTraining() {
  const user = await currentUser();
  const rows = user
    ? await prisma.$queryRaw<
        Array<{
          id: string;
          startsAt: Date;
          status: string;
          sessionStatus: string;
        }>
      >`SELECT r.id,r.startsAt,r.status,s.status AS sessionStatus FROM training_registrations r JOIN training_sessions s ON s.startsAt=r.startsAt WHERE r.pidUser=${user.pidUser} LIMIT 1`
    : [];
  const row = rows[0];
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <header>
        <p className="mb-2 text-sm text-muted-foreground">
          Learn with Sure Imports
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">My training</h1>
      </header>
      <section className="space-y-5 rounded-2xl bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">
          Buying and shipping from China
        </h2>
        {row ? (
          <>
            <p>{sessionLabel(row.startsAt)} · 7–8pm WAT</p>
            <p className="text-sm text-muted-foreground">
              {row.sessionStatus !== 'OPEN'
                ? 'This session has been cancelled. Please contact our team for help.'
                : row.startsAt.getTime() + 3600000 < Date.now()
                  ? 'Your training session has ended. Thank you for joining us.'
                  : 'Your free live session is booked. Open your registration to see the joining details and manage reminders.'}
            </p>
            {Date.now() <= row.startsAt.getTime() + 7 * 86400000 && (
              <Button asChild>
                <Link
                  href={`/register/booking?token=${encodeURIComponent(trainingToken(row.id))}`}
                >
                  View my registration
                </Link>
              </Button>
            )}
          </>
        ) : (
          <>
            <p className="text-muted-foreground">
              Join our free 60-minute live training on purchasing from Chinese
              websites, planning your costs, and shipping to Nigeria.
            </p>
            <Button asChild>
              <Link href="/register">See the next session</Link>
            </Button>
          </>
        )}
      </section>
    </main>
  );
}
