import { Link } from 'react-router';
import type { ArticleListItemDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { getPersonId, getPersonName } from '@/lib/utils';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';

type ArticleRowProps = {
  article: ArticleListItemDto;
  /** compact drops the description, for short lists such as the home page. */
  compact?: boolean;
  className?: string;
};

/** One article in a reading list: title, summary, author and reading time. */
const ArticleRow = ({ article, compact = false, className }: ArticleRowProps) => {
  const author = getPersonName(article.author);
  const minutes = article.readingMinutes;
  // Articles without a description show the start of their content instead
  const summary = article.description || article.excerpt;

  return (
    <article className={cn('group relative py-5', className)}>
      <h3
        className={cn(
          'font-semibold tracking-[-0.012em] text-pretty [font-stretch:90%]',
          compact ? 'text-base' : 'text-xl'
        )}
      >
        <Link
          to={`/articles/${article.id}`}
          className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 focus-visible:underline"
        >
          {article.title}
        </Link>
      </h3>
      {!compact && summary && (
        <p className="mt-1.5 line-clamp-2 max-w-[70ch] text-[0.95rem] text-muted-foreground">
          {summary}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <InitialsAvatar
          name={author}
          index={getPersonId(article.author)}
          className="size-5"
          textSize="text-[9px]"
          hideTooltip
        />
        <span className="font-medium text-foreground/80">{author}</span>
        <span aria-hidden="true" className="h-3 w-px bg-border" />
        <span>{minutes} min read</span>
        <span aria-hidden="true" className="h-3 w-px bg-border" />
        <span>{timeAgo(article.updatedAt)}</span>
      </div>
    </article>
  );
};

export default ArticleRow;
