import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { registrationId } from '@/lib/training/tokens';
import { findRegistration } from '@/lib/training/store';
import { sessionLabel } from '@/lib/training/policy';
import { stopTrainingReminders } from './actions';
import styles from '../register.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Your training registration',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};
export default async function TrainingBooking({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = (await searchParams).token || '';
  const id = registrationId(token);
  const registration = id ? await findRegistration(id) : null;
  if (
    !registration ||
    Date.now() > registration.startsAt.getTime() + 7 * 86400000
  )
    notFound();
  const cancelled =
    registration.sessionStatus !== 'OPEN' ||
    registration.status === 'CANCELLED';
  const ended = Date.now() >= registration.startsAt.getTime() + 3600000;
  const joinOpen =
    !cancelled &&
    !ended &&
    Date.now() >= registration.startsAt.getTime() - 15 * 60000;
  return (
    <>
      <Navbar />
      <main className={styles.bookingPage}>
        <p className={styles.kicker}>Your free live training</p>
        <h1>
          {cancelled
            ? 'This session has been cancelled.'
            : ended
              ? 'Your session has ended.'
              : 'Your Saturday starts here.'}
        </h1>
        <p>
          Hello {registration.fullName}.{' '}
          {cancelled
            ? 'We have stopped the reminders for this session.'
            : 'Here are your registration details.'}
        </p>
        <section className={styles.bookingCard}>
          <h2>{sessionLabel(registration.startsAt)}</h2>
          <p>7–8pm WAT · Live on Zoom · 60 minutes</p>
          {!cancelled && !ended && (
            <>
              <p>
                We’ll cover purchasing from Chinese websites, understanding your
                costs, and air and sea shipping to Nigeria. Bring your questions
                and a product you have in mind.
              </p>
              <form action="/api/training/join" method="post">
                <input type="hidden" name="token" value={token} />
                <Button type="submit" disabled={!joinOpen}>
                  Join on Zoom
                </Button>
              </form>
              {!joinOpen && (
                <p className={styles.bookingHint}>
                  The joining button opens at 6:45pm WAT on your training day.
                </p>
              )}
              <a
                className={styles.calendarLink}
                href={`/api/training/calendar?token=${encodeURIComponent(token)}`}
              >
                Add to my calendar
              </a>
            </>
          )}
          {registration.remindersStoppedAt ? (
            <p className={styles.bookingHint}>
              Your training reminders are turned off. Your registration remains
              saved.
            </p>
          ) : (
            !cancelled &&
            !ended && (
              <form action={stopTrainingReminders}>
                <input type="hidden" name="token" value={token} />
                <Button variant="ghost" type="submit">
                  Stop training reminders
                </Button>
              </form>
            )
          )}
        </section>
        <p>
          Need help?{' '}
          <a className={styles.calendarLink} href="/contact-us#contact-options">
            Contact our team
          </a>
          .
        </p>
      </main>
      <Footer />
    </>
  );
}
