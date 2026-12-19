import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type AiPanelProps = {
  title: string;
  isPending: boolean;
  /** Markdown written by the AI. */
  text?: string;
  /** Message to show when the request failed. */
  error?: string;
  cached?: boolean;
  onRetry?: () => void;
  onClose: () => void;
  /** Shown under the answer, e.g. extra actions. */
  footer?: ReactNode;
  className?: string;
};

/** A tinted box that holds an AI answer, with its loading and error states. */
const AiPanel = ({
  title,
  isPending,
  text,
  error,
  cached,
  onRetry,
  onClose,
  footer,
  className
}: AiPanelProps) => (
  <section
    aria-label={title}
    aria-busy={isPending}
    className={cn('rounded-xl border border-primary/25 bg-primary/5 p-5', className)}
  >
    <header className="mb-3 flex items-center gap-2">
      <Sparkles className="size-4 text-primary" aria-hidden="true" />
      <h2 className="text-sm font-semibold">{title}</h2>
      <Button
        variant="ghost"
        size="icon"
        className="ml-auto size-7 text-muted-foreground"
        onClick={onClose}
        aria-label={`Close ${title.toLowerCase()}`}
      >
        <X />
      </Button>
    </header>

    {isPending && (
      <div className="space-y-2" role="status" aria-label="Writing">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    )}

    {!isPending && error && (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <p className="text-destructive">{error}</p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCcw /> Try again
          </Button>
        )}
      </div>
    )}

    {!isPending && !error && text && (
      <div className="prose-dc text-[0.95rem] [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
    )}

    {!isPending && !error && (text || footer) && (
      <footer className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        {footer}
        <span className="ml-auto">
          Written by AI and can be wrong{cached ? ' · saved answer' : ''}
        </span>
      </footer>
    )}
  </section>
);

export default AiPanel;
