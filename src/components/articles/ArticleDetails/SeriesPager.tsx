import { Link } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ArticleSeriesNavDto } from '@/api/model';
import { cn } from '@/lib/utils';

type SeriesPagerProps = {
  series: ArticleSeriesNavDto;
};

/** Previous / next part links at the end of an article in a series. */
const SeriesPager = ({ series }: SeriesPagerProps) => {
  const index = series.position - 1;
  const previous = index > 0 ? series.articles[index - 1] : undefined;
  const next = series.articles[index + 1];
  if (!previous && !next) return null;

  const card =
    'group flex flex-col gap-1 rounded-lg border p-4 transition-colors hover:border-article/50 hover:bg-article/5';

  return (
    <nav aria-label="More in this series" className="mt-14 grid gap-3 border-t pt-8 sm:grid-cols-2">
      {previous ? (
        <Link to={`/articles/${previous.id}`} className={card}>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowLeft className="size-3.5" /> Part {series.position - 1}
          </span>
          <span className="font-medium">{previous.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link to={`/articles/${next.id}`} className={cn(card, 'sm:text-right')}>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground sm:justify-end">
            Part {series.position + 1} <ArrowRight className="size-3.5" />
          </span>
          <span className="font-medium">{next.title}</span>
        </Link>
      )}
    </nav>
  );
};

export default SeriesPager;
