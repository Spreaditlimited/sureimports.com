'use client';

import { useEffect, useState } from 'react';
import { Video } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TrainingZoomJoin({
  token,
  startsAt,
  initialNow,
}: {
  token: string;
  startsAt: number;
  initialNow: number;
}) {
  const [now, setNow] = useState(initialNow);
  const opensAt = startsAt - 15 * 60000;
  const closesAt = startsAt + 3600000;
  const joinOpen = now >= opensAt && now < closesAt;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      const current = Date.now();
      setNow(current);
      const next = current < opensAt ? opensAt : closesAt;
      if (current < closesAt) {
        timer = setTimeout(update, Math.min(next - current, 60000));
      }
    }
    update();
    return () => clearTimeout(timer);
  }, [opensAt, closesAt]);

  return (
    <form
      action="/api/training/join"
      method="post"
      target="_blank"
      rel="noopener noreferrer"
    >
      <input type="hidden" name="token" value={token} />
      <Button type="submit" disabled={!joinOpen}>
        <Video size={17} aria-hidden />
        {now >= closesAt ? 'Session ended' : 'Join on Zoom'}
      </Button>
    </form>
  );
}
