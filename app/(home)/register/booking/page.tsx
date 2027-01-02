import RebookTraining from '@/components/training/RebookTraining';
import TrainingBookingHistory from '@/components/training/TrainingBookingHistory';
import { trainingAvailability } from '@/lib/training/store';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import TrainingOverflow from '@/components/training/TrainingOverflow';
import { trainingBroadcastUrl } from '@/lib/training/broadcast';
import { validTrainingEmailProof, registrationId } from '@/lib/training/tokens';
import { findRegistration } from '@/lib/training/store';
import { sessionLabel } from '@/lib/training/policy';
import {
  invitationProfile,
  invitationsEnabled,
} from '@/lib/training/invitations';
import ShareInvitation from '@/app/dashboard/training/ShareInvitation';
import { confirmEmail, stopTrainingReminders } from './actions';
import styles from '../register.module.css';
import WhatsAppJoiningView from '@/components/training/WhatsAppJoiningView';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Your training registration',
  robots: { index: false, follow: false },
  referrer: 'strict-origin-when-cross-origin',
};
export default async function TrainingBooking({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; emailProof?: string; wa?: string }>;
}) {
  const params = await searchParams;
  const token = params.token || '';
  const emailProof = params.emailProof || '';
  const whatsappNotice = /^[a-f0-9-]{36}$/i.test(params.wa || '')
    ? params.wa!
    : '';
  const id = registrationId(token);
  const registration = id ? await findRegistration(id) : null;
  if (!registration) notFound();
  const canConfirm = validTrainingEmailProof(registration.id, emailProof);
  const cancelled =
    registration.sessionStatus !== 'OPEN' ||
    registration.status === 'CANCELLED';
  const ended = Date.now() >= registration.startsAt.getTime() + 3600000;
  const availability =
    (ended || cancelled) && registration.status !== 'ATTENDED'
      ? await trainingAvailability()
      : null;
  const broadcastUrl =
    !cancelled && !ended ? trainingBroadcastUrl(registration.startsAt) : null;
  const joinOpen =
    !cancelled &&
    !ended &&
    Date.now() >= registration.startsAt.getTime() - 15 * 60000;
  const profile =
    !cancelled && (await invitationsEnabled())
      ? await invitationProfile(registration.id)
      : null;
  return (
    <>
      <Navbar />
      {whatsappNotice && (
        <WhatsAppJoiningView token={token} noticeId={whatsappNotice} />
      )}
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
        {availability?.open && (
          <RebookTraining
            token={token}
            previousStartsAt={registration.startsAt.toISOString()}
            nextStartsAt={availability.start.toISOString()}
          />
        )}
        {!cancelled && (
          <section className={styles.bookingCard}>
            <h2>
              {registration.confirmedAt
                ? 'Email confirmed. You’re all set.'
                : 'One last thing: confirm your email'}
            </h2>
            <p>
              {registration.confirmedAt
                ? 'Thank you. If someone invited you, your confirmed registration now counts towards their invitations.'
                : 'Confirm that you received this email. If a friend invited you, this also gives them credit for welcoming you.'}
            </p>
            {!registration.confirmedAt && canConfirm && (
              <form action={confirmEmail}>
                <input type="hidden" name="emailProof" value={emailProof} />
                <input type="hidden" name="token" value={token} />
                <Button type="submit">Confirm my email</Button>
              </form>
            )}
            {!registration.confirmedAt && !canConfirm && (
              <p className={styles.bookingHint}>
                Open the joining-details button in your training email to
                confirm. Signing in alone does not confirm an email address.
              </p>
            )}
          </section>
        )}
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
                {whatsappNotice && (
                  <input type="hidden" name="wa" value={whatsappNotice} />
                )}
                <Button type="submit" disabled={!joinOpen}>
                  Join on Zoom
                </Button>
              </form>
              {!joinOpen && (
                <p className={styles.bookingHint}>
                  The joining button opens at 6:45pm WAT on your training day.
                </p>
              )}
              {broadcastUrl && (
                <div className="mt-5">
                  <TrainingOverflow url={broadcastUrl} />
                </div>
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
                <input
                  type="hidden"
                  name="bookingKey"
                  value={registration.bookingKey || ''}
                />
                <input type="hidden" name="token" value={token} />
                <Button variant="ghost" type="submit">
                  Stop training reminders
                </Button>
              </form>
            )
          )}
        </section>
        <TrainingBookingHistory id={registration.id} />
        {profile && (
          <section className={styles.bookingCard}>
            <h2>Bring someone along</h2>
            <p>
              Know someone who wants to buy from China? Invite them to the next
              available Saturday. Your link keeps working after your own
              session.
            </p>
            <ShareInvitation url={profile.url} />
            <a className={styles.calendarLink} href="/dashboard/training">
              View your invitations and badges
            </a>
          </section>
        )}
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
