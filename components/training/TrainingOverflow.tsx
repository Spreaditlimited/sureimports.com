import { ExternalLink, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TrainingOverflow({ url }: { url: string }) {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-xl bg-secondary p-5">
      <div className="flex items-start gap-3">
        <Youtube
          size={21}
          className="mt-0.5 shrink-0 text-primary"
          aria-hidden
        />
        <div>
          <h3 className="text-sm font-semibold">
            If Zoom is full, join us on YouTube
          </h3>
          <p className="mt-1 max-w-lg text-sm leading-6 text-muted-foreground">
            Watch the same class and ask questions in the live chat. There is a
            short broadcast delay. The stream starts when the host goes live.
          </p>
        </div>
      </div>
      <Button asChild variant="outline" size="sm">
        <a href={url} target="_blank" rel="noopener noreferrer">
          Watch on YouTube <ExternalLink size={15} aria-hidden />
        </a>
      </Button>
    </div>
  );
}
