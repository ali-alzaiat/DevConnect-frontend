import type { MouseEvent } from 'react';
import { ListTree } from 'lucide-react';
import { useActiveHeading } from '@/hooks/useActiveHeading';
import { cn } from '@/lib/utils';
import type { TocEntry } from '../types';

type TableOfContentsProps = {
  entries: TocEntry[];
  className?: string;
};

/** "On this page": links to each heading, with the one being read marked. */
const TableOfContents = ({ entries, className }: TableOfContentsProps) => {
  const active = useActiveHeading(entries.map((e) => e.id));

  const jumpTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <nav aria-label="Table of contents" className={cn('text-sm', className)}>
      <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <ListTree className="size-3.5" /> On this page
      </p>
      <ol className="space-y-1 border-l">
        {entries.map((entry) => {
          const current = entry.id === active;
          return (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                onClick={(e) => jumpTo(e, entry.id)}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  '-ml-px block border-l-2 border-transparent py-1 pr-2 leading-snug text-muted-foreground transition-colors hover:text-foreground',
                  current && 'border-primary font-medium text-foreground'
                )}
                style={{ paddingLeft: `${0.75 + (entry.depth - 1) * 0.875}rem` }}
              >
                {entry.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default TableOfContents;
