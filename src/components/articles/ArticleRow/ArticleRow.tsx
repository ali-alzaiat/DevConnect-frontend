import { Link } from 'react-router';
import { BookmarkType, type ArticleResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { getPersonId, getPersonName, readingMinutes } from '@/lib/utils';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import BookmarkButton from '@/components/general/Bookmark/BookmarkButton';

type ArticleRowProps = {
  article: ArticleResponseDto;
  /** compact drops the description, for short lists such as the home page. */
  compact?: boolean;
  className?: string;
};

/** One article in a reading list: title, summary, author and reading time. */
const ArticleRow = ({ article, compact = false, className }: ArticleRowProps) => {
  const author = getPersonName(article.author);
  const minutes = readingMinutes(article.content);

  return (
    <article className={cn('group relative py-5 pr-10', className)}>
      <BookmarkButton
        type={BookmarkType.article}
        id={article.id}
        className={cn('absolute right-0', compact ? 'top-4' : 'top-5')}
      />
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
        <VisibilityBadge visibility={article.visibility} className="ml-1" />
      </div>
    </article>
  );
};

export default ArticleRow;
