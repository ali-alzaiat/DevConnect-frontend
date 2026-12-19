import type { BookmarkType } from '@/api/model';
import { useBookmark } from '@/hooks/api/useBookmark';
import BookmarkToggle, { type BookmarkToggleProps } from './BookmarkToggle';

type BookmarkButtonProps = Pick<BookmarkToggleProps, 'variant' | 'className'> & {
  type: BookmarkType;
  id: number;
};

/** Save-for-later button wired to the reading list API. */
const BookmarkButton = ({ type, id, variant, className }: BookmarkButtonProps) => {
  const { saved, loading, toggle } = useBookmark(type, id);
  return (
    <BookmarkToggle
      saved={saved}
      onToggle={toggle}
      noun={type}
      variant={variant}
      disabled={loading}
      className={className}
    />
  );
};

export default BookmarkButton;
