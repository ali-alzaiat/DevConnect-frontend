import { apiFileUrl } from '@/lib/coverImage';
import { cn } from '@/lib/utils';

type ArticleCoverProps = {
  url: string;
  className?: string;
  /** Load straight away, for the cover at the top of an article page */
  priority?: boolean;
};

/** An article's cover image, cropped to a 2:1 frame. Decorative: the title says what it is. */
const ArticleCover = ({ url, className, priority = false }: ArticleCoverProps) => (
  <img
    src={apiFileUrl(url)}
    alt=""
    loading={priority ? 'eager' : 'lazy'}
    decoding="async"
    {...(priority && { fetchPriority: 'high' as const })}
    className={cn('aspect-[2/1] w-full rounded-lg border bg-muted object-cover', className)}
  />
);

export default ArticleCover;
