import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronDown, Library, Settings2 } from 'lucide-react';
import type { ArticleSeriesNavDto } from '@/api/model';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type SeriesNavProps = {
  series: ArticleSeriesNavDto;
  currentId: number;
  /** Shown to the series author: opens rename / reorder. */
  onManage?: () => void;
};

/** The box at the top of an article in a series: where this part sits, and the other parts. */
const SeriesNav = ({ series, currentId, onManage }: SeriesNavProps) => {
  const [open, setOpen] = useState(series.articles.length <= 6);
  const total = series.articles.length;

  return (
    <section
      aria-label={`Series: ${series.title}`}
      className="mb-10 rounded-lg border border-article/30 bg-article/5"
    >
      <div className="flex items-start gap-3 p-4">
        <Library className="mt-0.5 size-5 shrink-0 text-article" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-article uppercase">
            Part {series.position} of {total}
          </p>
          <p className="font-semibold sm:truncate">{series.title}</p>
          {series.description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{series.description}</p>
          )}
        </div>
        {onManage && (
          <Button variant="ghost" size="sm" onClick={onManage} aria-label="Manage series">
            <Settings2 /> <span className="hidden sm:inline">Manage</span>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-expanded={open}
          aria-label={open ? 'Hide the parts' : 'Show the parts'}
          onClick={() => setOpen((o) => !o)}
        >
          <ChevronDown className={cn('transition-transform', open && 'rotate-180')} />
        </Button>
      </div>
      {open && (
        <ol className="border-t border-article/20 px-2 py-2">
          {series.articles.map((part, index) => {
            const current = part.id === currentId;
            return (
              <li key={part.id}>
                <Link
                  to={`/articles/${part.id}`}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'flex items-baseline gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-article/10',
                    current && 'bg-article/10 font-medium'
                  )}
                >
                  <span
                    className={cn(
                      'w-5 shrink-0 text-right tabular-nums text-muted-foreground',
                      current && 'text-article'
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 truncate">{part.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};

export default SeriesNav;
