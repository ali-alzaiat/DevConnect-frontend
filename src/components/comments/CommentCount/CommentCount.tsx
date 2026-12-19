import { MessageSquare } from 'lucide-react';
import { commentCountLabel } from '@/lib/commentUtils';
import { cn } from '@/lib/utils';

type CommentCountProps = {
  count: number | undefined;
  className?: string;
};

/** Speech bubble and number for cards. Hidden while an item has no comments. */
const CommentCount = ({ count, className }: CommentCountProps) => {
  if (!count) return null;
  return (
    <span
      className={cn('inline-flex items-center gap-1 tabular-nums', className)}
      title={commentCountLabel(count)}
    >
      <MessageSquare className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{commentCountLabel(count)}</span>
      <span aria-hidden="true">{count}</span>
    </span>
  );
};

export default CommentCount;
