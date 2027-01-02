'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
const date = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
export default function RebookTraining({
  token = '',
  previousStartsAt,
  nextStartsAt,
}: {
  token?: string;
  previousStartsAt: string;
  nextStartsAt: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false),
    [consent, setConsent] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState(''),
    [reserved, setReserved] = useState('');
  function close(value: boolean) {
    if (pending) return;
    setOpen(value);
    if (!value && reserved) router.refresh();
  }
  async function reserve() {
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/training/rebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, previousStartsAt, consent }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok)
        throw Error(result.error || 'Please try again.');
      setReserved(result.startsAt);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Please try again.');
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="rounded-2xl bg-primary/5 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-xl">
          <p className="mb-2 text-sm font-semibold text-primary">
            Another opportunity to learn
          </p>
          <h2 className="text-xl font-semibold">
            Missed your class? Join the next one.
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Reserve {date(nextStartsAt)}, 7–8pm WAT. Your account, invitations
            and rewards stay with you.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <CalendarDays size={17} aria-hidden />
          Reserve the next class
        </Button>
      </div>
      <Dialog open={open} onOpenChange={close}>
        <DialogContent className="max-w-md">
          {reserved ? (
            <>
              <CheckCircle2 className="h-10 w-10 text-primary" aria-hidden />
              <DialogTitle>Your place is reserved.</DialogTitle>
              <DialogDescription>
                {date(reserved)} · 7–8pm WAT. We’ll email your confirmation and
                send the remaining reminders for this class.
              </DialogDescription>
              <Button onClick={() => close(false)}>View my class</Button>
            </>
          ) : (
            <>
              <DialogTitle>Reserve your next Saturday</DialogTitle>
              <DialogDescription>
                {date(nextStartsAt)} · 7–8pm WAT. Your original booking stays in
                your history. We’ll reserve the next available class when you
                confirm.
              </DialogDescription>
              <label className="flex items-start gap-3 text-sm leading-6">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-primary"
                  disabled={pending}
                />
                <span>
                  Send my class details and reminders by email and WhatsApp. I
                  can stop these reminders from my joining-details page.
                </span>
              </label>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() => close(false)}
                >
                  Not now
                </Button>
                <Button disabled={pending || !consent} onClick={reserve}>
                  {pending ? 'Reserving…' : 'Confirm my place'}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
