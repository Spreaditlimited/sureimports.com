import Image from 'next/image';
import Link from '@/components/dashboard/navigation/DashboardLink';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Ship,
  Video,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sessionLabel } from '@/lib/training/policy';
import type { TrainingPromotionState } from '@/lib/training/promotion';
import styles from './TrainingPromotion.module.css';
const registration = (source: string) =>
  `/register?utm_source=account_dashboard&utm_medium=owned&utm_campaign=free_import_training&utm_content=${source}`;
export default function TrainingPromotion({
  state,
  compact = false,
}: {
  state: TrainingPromotionState;
  compact?: boolean;
}) {
  if (compact && !state.open && !state.registered) return null;
  if (compact && state.registered)
    return (
      <section className={styles.registered}>
        <span className={styles.icon}>
          <CalendarDays size={22} />
        </span>
        <div>
          <strong>
            {state.invitesEnabled
              ? 'Your next invite could help someone get started.'
              : 'Your training, in one place.'}
          </strong>
          <p>
            {state.invitesEnabled
              ? 'Share your training link for future Saturday sessions. Reach 10 confirmed invitations and get 25% off our purchasing fee on an eligible first order.'
              : 'Find your session details and joining instructions.'}
          </p>
        </div>
        <Link
          href={
            state.invitesEnabled
              ? '/dashboard/training#invite-others'
              : '/dashboard/training'
          }
        >
          {state.invitesEnabled ? 'Share my training link' : 'My training'}{' '}
          <ArrowRight size={17} />
        </Link>
      </section>
    );
  if (compact)
    return (
      <section
        className={styles.compact}
        aria-label="Free live import training"
      >
        <div>
          <span className={styles.kicker}>YOUR ACCOUNT. YOUR NEXT STEP.</span>
          <h2>Found a product in China? Know how to bring it home.</h2>
          <p>
            Join Tochukwu Nkwocha for a free live class on buying and shipping
            to Nigeria. Bring your product questions.
          </p>
          <div className={styles.meta}>
            <span>
              <CalendarDays size={16} />
              {sessionLabel(state.start)}
            </span>
            <span>
              <Clock3 size={16} />
              7–8pm WAT
            </span>
            <span>
              <Video size={16} />
              Live on Zoom
            </span>
          </div>
        </div>
        <div className={styles.compactAction}>
          <span className={styles.free}>FREE LIVE CLASS</span>
          <Button asChild>
            <Link href={registration('overview')}>
              Reserve my free place <ArrowRight size={16} />
            </Link>
          </Button>
          <Link className={styles.detailsLink} href="/dashboard/training">
            See what you’ll learn
          </Link>
        </div>
      </section>
    );
  return (
    <div className={styles.full}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.kicker}>FREE LIVE CHINA IMPORT TRAINING</span>
          <h1>Your next import starts with knowing how.</h1>
          <p className={styles.intro}>
            A product on 1688. A supplier on Alibaba. A business idea you want
            to try. Learn the steps between finding it and getting it to
            Nigeria.
          </p>
          <Button asChild className={styles.mobileCta}>
            <Link href={registration('my_training_mobile')}>
              {state.open ? 'Reserve my free place' : 'View training details'}
              <ArrowRight size={17} />
            </Link>
          </Button>
          <p className={styles.websites}>1688 · Alibaba · Taobao · Pinduoduo</p>
          <div className={styles.host}>
            <Image
              src="/home/team/tm-tochukwu.jpeg"
              alt="Tochukwu Nkwocha"
              width={64}
              height={72}
            />
            <div>
              <span>Learn with</span>
              <strong>Tochukwu Nkwocha</strong>
              <p>
                Founder, Sure Imports · buying and shipping from China since
                2018.
              </p>
            </div>
          </div>
        </div>
        <aside className={styles.booking}>
          <span className={styles.free}>ONE PRACTICAL HOUR. NO CLASS FEE.</span>
          <div className={styles.dateIcon}>
            <CalendarDays size={28} />
          </div>
          <h2>
            {state.open
              ? 'Your next available class'
              : 'Learn with Sure Imports'}
          </h2>
          <strong className={styles.date}>{sessionLabel(state.start)}</strong>
          <div className={styles.bookingFacts}>
            <span>
              <Clock3 size={18} />
              7pm–8pm WAT · Nigeria time
            </span>
            <span>
              <Video size={18} />
              Live on Zoom
            </span>
            <span>
              <MessageCircle size={18} />
              Ask your own questions
            </span>
          </div>
          <Button asChild>
            <Link href={registration('my_training')}>
              {state.open ? 'Reserve my free place' : 'View training details'}
              <ArrowRight size={17} />
            </Link>
          </Button>
          <p>
            {state.open
              ? 'You’ll be booked for this session. We’ll email your joining details and reminders.'
              : 'Registration is currently paused. Check the training page for availability.'}
          </p>
          <small>No obligation to place an order.</small>
        </aside>
      </header>
      <section className={styles.lessons} aria-labelledby="training-outcomes">
        <div className={styles.sectionHeading}>
          <span className={styles.kicker}>LEAVE WITH A CLEARER PLAN</span>
          <h2 id="training-outcomes">
            From a product link to a plan you understand.
          </h2>
          <p>
            For your first order, your next stock purchase, or goods you’ve
            already bought and need to ship.
          </p>
        </div>
        <div className={styles.lessonGrid}>
          {[
            {
              Icon: ShoppingBag,
              title: 'Know what you’re buying',
              text: 'See what to check on a product listing: the option, quantity, supplier and details that can change your order.',
            },
            {
              Icon: PackageCheck,
              title: 'Understand the full cost',
              text: 'Learn to use Buy from Chinese Websites to estimate landed cost, and understand purchasing fees, packed weight and CBM.',
            },
            {
              Icon: Ship,
              title: 'Choose how it gets here',
              text: 'Understand our China warehouse, free standard consolidation, air and sea shipping, Lagos collection and separately paid onward delivery.',
            },
          ].map(({ Icon, title, text }, i) => (
            <article key={title}>
              <div className={styles.lessonIcon} data-tone={i}>
                <Icon size={24} />
                <span>0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.prepare}>
        <div>
          <MessageCircle size={25} />
          <h2>Bring the question holding you back.</h2>
          <p>
            Can you start with a small order? What happens when several
            suppliers send parcels? How do you compare air and sea shipping?
            This is a live class, with time for questions.
          </p>
        </div>
        <ul>
          <li>
            <Check size={17} />
            Have a product link or example ready.
          </li>
          <li>
            <Check size={17} />
            Use your existing Sure Imports account.
          </li>
          <li>
            <Check size={17} />
            Register once for the next available Saturday.
          </li>
        </ul>
      </section>
    </div>
  );
}
