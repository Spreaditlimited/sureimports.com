'use client';
import { useEffect, useState } from 'react';
import { UserRoundPlus, Orbit, Crown, Check, Sparkles } from 'lucide-react';
import { MILESTONES } from '@/lib/training/milestones';
import styles from './training.module.css';
const icons = [UserRoundPlus, Orbit, Crown];
const colours = ['', styles.levelYellow, styles.levelRed];
export default function MilestoneJourney({
  confirmed,
  profileCode,
}: {
  confirmed: number;
  profileCode: string;
}) {
  const [celebration, setCelebration] = useState('');
  useEffect(() => {
    const earned = [...MILESTONES].reverse().find((m) => confirmed >= m.count);
    if (!earned) return;
    try {
      const key = `si-training-badge:${profileCode}`;
      const previous = Number(localStorage.getItem(key) || 0);
      if (earned.count > previous) {
        setCelebration(
          `${earned.name} unlocked. Look at the circle you’re building!`,
        );
        localStorage.setItem(key, String(earned.count));
      }
    } catch {
      /* Badges still work when browser storage is unavailable. */
    }
  }, [confirmed, profileCode]);
  return (
    <>
      {celebration && (
        <p className={styles.celebration} role="status">
          <Sparkles size={20} />
          {celebration}
        </p>
      )}
      <div className={styles.journey}>
        {MILESTONES.map((m, index) => {
          const earned = confirmed >= m.count,
            Icon = icons[index];
          return (
            <article
              key={m.count}
              className={`${styles.level} ${colours[index]}`}
              data-earned={earned}
            >
              <div className={styles.levelTop}>
                <span className={styles.medallion} aria-hidden="true">
                  <svg viewBox="0 0 80 80" className={styles.ring}>
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      className={styles.ringTrack}
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      pathLength="100"
                      strokeDasharray={`${Math.min(100, (confirmed / m.count) * 100)} 100`}
                      className={styles.ringProgress}
                    />
                  </svg>
                  <Icon size={30} strokeWidth={1.6} />
                </span>
                <span className={styles.levelNumber}>Level {index + 1}</span>
              </div>
              <h3>{m.name}</h3>
              <p>
                {m.count} confirmed{' '}
                {m.count === 1 ? 'invitation' : 'invitations'}
              </p>
              <span className={styles.levelStatus}>
                {earned ? (
                  <>
                    <Check size={14} />
                    Unlocked
                  </>
                ) : (
                  `${m.count - confirmed} ${m.count - confirmed === 1 ? 'person' : 'people'} away`
                )}
              </span>
            </article>
          );
        })}
      </div>
    </>
  );
}
