import { Link } from 'react-router';
import type { ArticleResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { getPersonId, getPersonName } from '@/lib/utils';
import { apiFileUrl } from '@/lib/coverImage';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import TagLink from '@/components/general/Follow/TagLink';

type ArticleRowProps = {
  article: ArticleResponseDto;
  /** compact drops the description, for short lists such as the home page. */
  compact?: boolean;
  className?: string;
};

/** One article in a reading list: title, summary, author, reading time and a small cover. */
const ArticleRow = ({ article, compact = false, className }: ArticleRowProps) => {
  const author = getPersonName(article.author);
  const minutes = article.readingTimeMinutes;
  const showCover = !compact && !!article.coverImageUrl;

  return (
    <article className={cn('group relative flex gap-5 py-5', className)}>
      <div className="min-w-0 flex-1">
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
        {!compact && article.description && (
          <p className="mt-1.5 line-clamp-2 max-w-[70ch] text-[0.95rem] text-muted-foreground">
            {article.description}
          </p>
        )}
        {!compact && article.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {article.tags.slice(0, 4).map((tag) => (
              <TagLink key={tag} tag={tag} />
            ))}
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs whitespace-nowrap text-muted-foreground">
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
          <VisibilityBadge visibility={article.visibility} className="ml-1" />
        </div>
      </div>
      {showCover && (
        <img
          src={apiFileUrl(article.coverImageUrl!)}
          alt=""
          loading="lazy"
          decoding="async"
          className="mt-1 aspect-[2/1] w-20 shrink-0 self-start rounded-md border bg-muted object-cover sm:w-44"
        />
      )}
    </article>
  );
};

export default ArticleRow;
