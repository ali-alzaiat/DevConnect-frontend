import { Link } from 'react-router';
import { BookmarkType, type BookmarkResponseDto } from '@/api/model';
import KindIcon from '@/components/general/KindIcon';
import BookmarkButton from '@/components/general/Bookmark/BookmarkButton';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import { Badge } from '@/components/ui/badge';
import { timeAgo } from '@/lib/time-ago';

type ReadingListRowProps = { bookmark: BookmarkResponseDto };

/** One saved article or snippet: what it is, who wrote it and when it was saved. */
const ReadingListRow = ({ bookmark }: ReadingListRowProps) => {
  const isArticle = bookmark.type === BookmarkType.article;
  const item = isArticle ? bookmark.article : bookmark.snippet;
  if (!item) return null;

  const title = 'title' in item ? item.title : item.name;
  const href = isArticle ? `/articles/${item.id}` : `/snippets/${item.id}`;
  const tags = 'tags' in item ? item.tags : [];

  return (
    <article className="group relative flex items-start gap-4 py-5">
      <KindIcon kind={isArticle ? 'article' : 'snippet'} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold tracking-[-0.012em] text-pretty">
          <Link
            to={href}
            className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 focus-visible:underline"
          >
            {title}
          </Link>
        </h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 max-w-[70ch] text-sm text-muted-foreground">
            {item.description}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">{item.author.name}</span>
          <span aria-hidden="true" className="h-3 w-px bg-border" />
          <span>Saved {timeAgo(bookmark.createdAt)}</span>
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
          <VisibilityBadge visibility={item.visibility} />
        </div>
      </div>
      <BookmarkButton type={bookmark.type} id={item.id} className="-mt-1 -mr-2" />
    </article>
  );
};

export default ReadingListRow;
