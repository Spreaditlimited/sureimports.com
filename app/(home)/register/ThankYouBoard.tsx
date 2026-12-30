import { Crown, Gift, Orbit, Sparkles, UserRoundPlus } from 'lucide-react';
import { trainingLeaderboard } from '@/lib/training/leaderboard';
import { nextSaturday, sessionLabel } from '@/lib/training/policy';
import { trainingLevel } from '@/lib/training/milestones';
import styles from './ThankYouBoard.module.css';
const icons = [UserRoundPlus, Orbit, Crown];
const colours = [styles.blue, styles.yellow, styles.red];
export default async function ThankYouBoard({
  preview = false,
}: {
  preview?: boolean;
}) {
  const isPreview = preview && process.env.NODE_ENV === 'development';
  const board = isPreview
    ? {
        startsAt: nextSaturday().toISOString(),
        rows: [
          { name: 'Amaka O.', total: 12, rank: 1, lifetimeTotal: 14 },
          { name: 'Tunde A.', total: 8, rank: 2, lifetimeTotal: 8 },
          { name: 'Zainab M.', total: 5, rank: 3, lifetimeTotal: 6 },
          { name: 'Chidi E.', total: 5, rank: 3, lifetimeTotal: 5 },
          { name: 'Ada N.', total: 2, rank: 5, lifetimeTotal: 2 },
        ],
      }
    : await trainingLeaderboard();
  if (!board?.rows.length) return null;
  return (
    <section aria-labelledby="invitation-thanks" className={styles.board}>
      {isPreview && (
        <p id="recognition-preview" className={styles.preview}>
          Local design preview · Sample names and counts only.
        </p>
      )}
      <div className={styles.layout}>
        <div>
          <p className={styles.kicker}>
            <Sparkles size={16} aria-hidden="true" />
            Look who’s growing the circle
          </p>
          <h2 id="invitation-thanks" className={styles.heading}>
            Thanks for bringing people along.
          </h2>
          <p className={styles.intro}>
            A little thank you to the people bringing others along. Here’s who
            has welcomed the most confirmed registrations for{' '}
            {sessionLabel(new Date(board.startsAt))}.
          </p>
          <div
            className={styles.legend}
            aria-label="Invitation levels: First person welcomed, Circle builder and Community champion"
          >
            {icons.map((Icon, index) => (
              <span
                key={index}
                className={`${styles.legendIcon} ${colours[index]}`}
                aria-hidden="true"
              >
                <Icon size={23} strokeWidth={1.7} />
              </span>
            ))}
            <p className={styles.legendText}>
              One invitation starts it.
              <br />
              Your circle grows from there.
            </p>
          </div>
          <div className={styles.reward}>
            <Gift size={21} aria-hidden="true" />
            <div>
              <strong>
                10 confirmed invites. A thank you for your first order.
              </strong>
              <p>
                Get 25% off our purchasing fee on your first Buy from Chinese
                Websites order: 7.5% instead of 10%. Purchasing fee only.
              </p>
            </div>
          </div>
          <p className={styles.privacy}>
            Register to get your invitation link. Public recognition is always
            your choice.
          </p>
        </div>
        <div>
          <ol className={styles.list} aria-label="This Saturday’s top inviters">
            {board.rows.map((row, index) => {
              const level = trainingLevel(row.lifetimeTotal)!;
              const Icon = icons[level.level - 1];
              return (
                <li
                  key={index}
                  className={`${styles.row} ${colours[level.level - 1]}`}
                >
                  <span className={styles.rank} aria-label={`Rank ${row.rank}`}>
                    #{row.rank}
                  </span>
                  <span className={styles.badge} aria-hidden="true">
                    <Icon size={25} strokeWidth={1.6} />
                  </span>
                  <div>
                    <p className={styles.name}>{row.name}</p>
                    <p className={styles.level}>
                      Level {level.level} · {level.name}
                    </p>
                    <p className={styles.lifetime}>
                      {row.lifetimeTotal} total confirmed{' '}
                      {row.lifetimeTotal === 1 ? 'invitation' : 'invitations'}
                    </p>
                  </div>
                  <div className={styles.count}>
                    <strong>{row.total}</strong>
                    <span>for this class</span>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className={styles.note}>
            This Saturday’s count sets your place. Your level celebrates all
            your confirmed invitations. Equal counts share a place.
          </p>
        </div>
      </div>
    </section>
  );
}
