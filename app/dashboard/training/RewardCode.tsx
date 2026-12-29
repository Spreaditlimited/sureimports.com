'use client';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export default function RewardCode({
  pidOrder,
  onApplied,
}: {
  pidOrder: string;
  onApplied: () => void;
}) {
  const fieldId = useId();
  const [code, setCode] = useState(''),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <div className="space-y-3 py-5">
      <label className="block text-sm font-medium" htmlFor={fieldId}>
        Have a training invitation reward?
      </label>
      <div className="flex flex-wrap gap-3">
        <Input
          id={fieldId}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Your personal WELCOME code"
          maxLength={32}
          className="max-w-xs"
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy || !code.trim()}
          onClick={async () => {
            setBusy(true);
            setNotice('');
            try {
              const response = await fetch('/api/training/reward', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, pidOrder }),
              });
              const result = await response.json();
              setNotice(result.error || result.message);
              if (response.ok) onApplied();
            } catch {
              setNotice('Unable to apply your code. Please try again.');
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? 'Applying…' : 'Apply reward'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {notice ||
          'Earned after 10 confirmed training invitations. Purchasing fee only; first order only.'}
      </p>
    </div>
  );
}
