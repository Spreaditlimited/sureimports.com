'use client';
import { useState } from 'react';
import { Copy, Check, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
export default function ShareInvitation({
  url,
  compact = false,
}: {
  url: string;
  compact?: boolean;
}) {
  const [notice, setNotice] = useState('');
  const text =
    'Join Sure Imports’ free live training on buying from Chinese websites and shipping to Nigeria. Your place is for the next available Saturday, 7–8pm WAT.';
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Invitation link copied.');
    } catch {
      setNotice('Select and copy your invitation link below.');
    }
  }
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title: 'Learn to buy and ship from China',
          text,
          url,
        });
      else await copy();
    } catch {
      /* User dismissed sharing. */
    }
  }
  return (
    <div className="space-y-3">
      {!compact && (
        <label className="block text-xs font-medium text-muted-foreground">
          Your personal invitation link
          <input
            readOnly
            aria-label="Your invitation link"
            value={url}
            onFocus={(event) => event.target.select()}
            className="mt-2 w-full rounded-lg bg-secondary px-3 py-3 text-sm text-foreground"
          />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Invite on WhatsApp
          </a>
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={copy}>
          {notice.startsWith('Invitation') ? (
            <Check size={15} />
          ) : (
            <Copy size={15} />
          )}
          <span className="ml-2">Copy link</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={share}
          aria-label="More sharing options"
        >
          <Share2 size={16} />
        </Button>
      </div>
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {notice}
      </p>
    </div>
  );
}
