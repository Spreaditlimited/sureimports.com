import { trainingBookingHistory } from '@/lib/training/rebooking';
import { sessionLabel } from '@/lib/training/policy';
export default async function TrainingBookingHistory({ id }: { id: string }) {
  const rows = await trainingBookingHistory(id);
  if (rows.length < 2) return null;
  return (
    <section className="rounded-2xl bg-card p-6 sm:p-8">
      <h2 className="text-lg font-semibold">Your class history</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        One registration. A record of each place you reserved.
      </p>
      <ol className="mt-4 max-h-72 space-y-3 overflow-y-auto">
        {rows.map((row) => (
          <li
            key={row.bookingKey || 'original'}
            className="flex flex-wrap items-start justify-between gap-2 rounded-xl bg-secondary/30 p-4 text-sm"
          >
            <div>
              <p className="font-medium">{sessionLabel(row.startsAt)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {row.bookingKey ? 'Return booking' : 'Original registration'} ·
                7–8pm WAT
              </p>
            </div>
            <span className="text-xs font-medium text-primary">
              {row.sessionStatus !== 'OPEN'
                ? 'Cancelled'
                : row.status === 'ATTENDED'
                  ? 'Attended'
                  : row.status === 'NO_SHOW'
                    ? 'Did not attend'
                    : row.startsAt.getTime() + 3600000 <= Date.now()
                      ? 'Session ended'
                      : 'Place reserved'}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
