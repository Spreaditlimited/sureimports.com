import RebookTraining from '@/components/training/RebookTraining';
import TrainingBookingHistory from '@/components/training/TrainingBookingHistory';
import { findRegistration, trainingAvailability } from '@/lib/training/store';
import TrainingPromotion from '@/components/training/TrainingPromotion';
import TrainingOverflow from '@/components/training/TrainingOverflow';
import TrainingZoomJoin from '@/components/training/TrainingZoomJoin';
import { trainingBroadcastUrl } from '@/lib/training/broadcast';
import { trainingPromotionFor } from '@/lib/training/promotion';
import MilestoneJourney from './MilestoneJourney';
import styles from './training.module.css';
import Link from 'next/link';
import { CalendarDays, ArrowUpRight, Award, Gift, Users } from 'lucide-react';
import { currentUser } from '@/lib/auth/current-user';
import { prisma } from '@/lib/prisma';
import { trainingToken } from '@/lib/training/tokens';
import { sessionLabel } from '@/lib/training/policy';
import { invitationStats } from '@/lib/training/invitations';
import { MILESTONES } from '@/lib/training/milestones';
import { Button } from '@/components/ui/button';
import ShareInvitation from './ShareInvitation';
import { setRecognition } from './actions';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'My training',
  robots: { index: false, follow: false },
};
export default async function MyTraining() {
  const user = await currentUser();
  const [owner] = user
    ? await prisma.$queryRaw<
        Array<{
          id: string;
          startsAt: Date;
          status: string;
          sessionStatus: string;
        }>
      >`SELECT r.id,r.startsAt,r.status,s.status AS sessionStatus FROM training_registrations r JOIN training_sessions s ON s.startsAt=r.startsAt WHERE r.pidUser=${user.pidUser} AND r.programmeId='china-import-training' LIMIT 1`
    : [];
  const row = owner ? await findRegistration(owner.id) : null;
  if (!row) {
    return (
      <main className="mx-auto max-w-[1200px] px-4 py-7 sm:px-6 lg:px-8">
        <TrainingPromotion
          state={await trainingPromotionFor(
            user?.pidUser || '',
            user?.userEmail || '',
          )}
        />
      </main>
    );
  }
  const stats = row ? await invitationStats(row.id) : null;
  const now = Date.now();
  const ended = row.startsAt.getTime() + 3600000 <= now;
  const cancelled =
    row?.sessionStatus !== 'OPEN' || row?.status === 'CANCELLED';
  const availability =
    (ended || cancelled) && row.status !== 'ATTENDED'
      ? await trainingAvailability()
      : null;
  const broadcastUrl =
    !cancelled && !ended ? trainingBroadcastUrl(row.startsAt) : null;
  const next = MILESTONES.find((m) => m.count > (stats?.confirmed || 0));
  const panel = 'rounded-2xl bg-card p-6 shadow-sm sm:p-8';
  const sessionCard = (
    <section
      className={`${panel} flex flex-wrap items-center justify-between gap-6`}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row">
        <span className="rounded-xl bg-primary/10 p-3 text-primary">
          <CalendarDays size={24} />
        </span>
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {row
              ? cancelled
                ? 'Session cancelled'
                : ended
                  ? 'Your session'
                  : 'Your place is reserved'
              : 'Your next step'}
          </p>
          <h2 className="text-xl font-semibold tracking-tight">
            Buying and shipping from China
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {row
              ? `${sessionLabel(row.startsAt)} · 7–8pm WAT · Zoom`
              : 'Free live training · Saturdays, 7–8pm WAT'}
          </p>
          <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            {row
              ? cancelled
                ? 'You can reserve a place in the next available class below.'
                : ended
                  ? 'Your session has ended. If you missed it, reserve another Saturday below. You can keep inviting others too.'
                  : 'Bring your questions and a product you have in mind. Joining opens at 6:45pm WAT.'
              : 'Learn how to buy from Chinese websites, understand your costs and ship to Nigeria.'}
          </p>
        </div>
      </div>
      {!cancelled && !ended && (
        <TrainingZoomJoin
          token={trainingToken(row.id)}
          startsAt={row.startsAt.getTime()}
          initialNow={now}
        />
      )}
      {broadcastUrl && <TrainingOverflow url={broadcastUrl} />}
    </section>
  );

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-[.16em] text-muted-foreground">
            Learn. Share. Grow.{' '}
            <span className={styles.colourMark} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">My training</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Help someone take their next step. Share your link, grow your circle
            and unlock invitation rewards.
          </p>
        </div>
        <Link
          href="/dashboard/procurement/create-order"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary"
        >
          Start an order <ArrowUpRight size={16} />
        </Link>
      </header>
      {availability?.open && (
        <RebookTraining
          previousStartsAt={row.startsAt.toISOString()}
          nextStartsAt={availability.start.toISOString()}
        />
      )}
      {(!stats || !stats.enabled) && sessionCard}
      {stats && stats.enabled && (
        <>
          <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
            <section
              id="invite-others"
              className={`${panel} ${styles.shareCard}`}
            >
              <span className={`mb-5 ${styles.inviteIcon}`}>
                <Users size={24} />
              </span>
              <h2 className="text-2xl font-semibold tracking-tight">
                Your next invite could make a difference.
              </h2>
              <p className="mb-6 mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
                Invite a friend, a reseller or someone planning their first
                import to a future Saturday class. Share your personal link
                below. At 10 confirmed invitations, eligible first-time
                customers get 25% off our purchasing fee.
              </p>
              <ShareInvitation url={stats.profile.url} />
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Your invitation is personal. Each person books the next
                available Saturday and confirms their email. You can invite
                people even after attending.
              </p>
            </section>
            <section className={panel}>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                People you’ve welcomed
              </p>
              <div className="my-5 flex items-baseline gap-3">
                <strong
                  className={`text-6xl font-semibold tracking-tight ${styles.counter}`}
                >
                  {stats.confirmed}
                </strong>
                <span className="text-sm text-muted-foreground">
                  confirmed invitations
                </span>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span>{stats.pending} awaiting email confirmation</span>
                {stats.review > 0 && <span>{stats.review} being checked</span>}
              </div>
              <div
                className={styles.progress}
                role="progressbar"
                aria-label="Progress towards 10 confirmed invitations"
                aria-valuenow={Math.min(10, stats.confirmed)}
                aria-valuemin={0}
                aria-valuemax={10}
              >
                {Array.from({ length: 10 }, (_, index) => (
                  <span
                    key={index}
                    data-filled={index < stats.confirmed}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-sm font-medium">
                {next
                  ? `${next.count - stats.confirmed} more to ${next.name.toLowerCase()}.`
                  : 'You’re a Community champion. Thank you.'}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                All-time total. Repeat registrations and self-invitations do not
                count. No one’s contact details are shared here.
              </p>
            </section>
          </div>
          {sessionCard}
          <section className={panel}>
            <div className="mb-6 flex items-center gap-3">
              <Award className="text-primary" size={22} />
              <h2 className="text-lg font-semibold">
                Your circle, levelled up.
              </h2>
            </div>
            <div className="rounded-2xl bg-card p-6">
              <h2 className="text-xl font-semibold">
                Put what you learn into practice
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Suggest a product or join an approved Group Buy. Share the bulk
                quantity while Sure Imports handles purchasing, shipping and
                clearing to Lagos.
              </p>
              <Link
                href="/group-buy"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary"
              >
                Explore Group Buy <ArrowUpRight size={16} />
              </Link>
            </div>
            <MilestoneJourney
              confirmed={stats.confirmed}
              profileCode={stats.profile.code}
            />
          </section>
          <section className={`${panel} grid gap-6 md:grid-cols-[1fr_.8fr]`}>
            <div>
              <span className={styles.rewardIcon}>
                <Gift size={25} strokeWidth={1.7} />
              </span>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Your 10-invitation thank you
              </p>
              <h2 className="max-w-md text-2xl font-semibold tracking-tight">
                Get 25% off our purchasing fee.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
                Invite 10 people who confirm their training registration. On
                your first Buy from Chinese Websites order, your purchasing fee
                drops from 10% to 7.5% — a saving of one-quarter on the fee.
              </p>
              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                Use your personal code once, on your first Buy from Chinese
                Websites order. The discount applies to our purchasing fee only.
                Product prices and shipping charges stay the same; applicable
                taxes are calculated as usual.
              </p>
            </div>
            <div className="self-center rounded-xl bg-secondary p-6">
              <p className="text-sm font-semibold">
                {stats.reward?.status === 'INELIGIBLE'
                  ? 'This reward is for first-time customers'
                  : stats.reward?.status === 'USED'
                    ? 'Thank-you code used'
                    : stats.reward?.status === 'RESERVED'
                      ? 'Your code is attached to an order'
                      : stats.reward?.status === 'AVAILABLE'
                        ? 'Your thank-you code is ready'
                        : 'Your next order could cost less'}
              </p>
              {stats.reward &&
              ['AVAILABLE', 'RESERVED', 'USED'].includes(
                stats.reward.status,
              ) ? (
                <>
                  <code className="my-4 block break-all text-lg font-semibold tracking-wide">
                    {stats.reward.code}
                  </code>
                  <p className="text-xs leading-6 text-muted-foreground">
                    {stats.reward.pidOrder
                      ? `Order: ${stats.reward.pidOrder}. A failed payment does not use up your reward; retry on this order.`
                      : 'Open your saved order and apply this code before paying. Your fee and order total update before checkout.'}
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {stats.reward?.status === 'INELIGIBLE' ? (
                    'You have already bought through Buy from Chinese Websites, so this first-order offer does not apply. You can still earn badges and recognition for your invitations.'
                  ) : (
                    <>
                      {Math.max(0, 10 - stats.confirmed)} more confirmed{' '}
                      {10 - stats.confirmed === 1
                        ? 'invitation'
                        : 'invitations'}{' '}
                      to unlock your code.
                    </>
                  )}
                </p>
              )}
            </div>
          </section>
          <section className={panel}>
            <h2 className="text-lg font-semibold">
              A place on the thank-you board
            </h2>
            <p className="mb-4 mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              We celebrate the people welcoming others to each Saturday’s
              session. Joining the public board is optional. We show only{' '}
              {stats.profile.publicName}; your email and phone number stay
              private. Your badges and reward work either way.
            </p>
            <form
              action={setRecognition}
              className="flex flex-wrap items-center gap-4"
            >
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  name="recognition"
                  defaultChecked={!!stats.profile.publicRecognition}
                  className="h-4 w-4 accent-primary"
                />
                Include me on the weekly thank-you board
              </label>
              <Button type="submit" variant="outline" size="sm">
                Save preference
              </Button>
            </form>
          </section>
        </>
      )}
      {stats && !stats.enabled && (
        <section className={panel}>
          <h2 className="font-semibold">Invitations are paused</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your registration and any earned invitations remain saved. Check
            back for sharing and recognition.
          </p>
        </section>
      )}
      <TrainingBookingHistory id={row.id} />
    </main>
  );
}
