import { useState } from 'react';
import { toast } from 'sonner';
import { MessagesSquare } from 'lucide-react';
import { CommentOrder } from '@/api/model';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { commentCountLabel, uniqueById } from '@/lib/commentUtils';
import { cn } from '@/lib/utils';
import { useCommentActions, useCommentThread, type CommentSubject } from '@/hooks/api/useComments';
import CommentComposer from '../CommentComposer/CommentComposer';
import CommentThread from './CommentThread';

type CommentsSectionProps = {
  subject: CommentSubject;
  /** From the item itself, so the heading shows before the comments load */
  count?: number;
  className?: string;
};

/** The discussion under an article or snippet: write a comment, read and reply to others. */
const CommentsSection = ({ subject, count, className }: CommentsSectionProps) => {
  const [order, setOrder] = useState<CommentOrder>(CommentOrder.newest);
  const thread = useCommentThread(subject, order);
  const actions = useCommentActions(subject);
  const comments = uniqueById(thread.data?.pages.map((page) => page.data ?? []) ?? []);
  const total = count ?? 0;

  const post = async (body: string) => {
    try {
      await actions.post(body);
    } catch (err) {
      toast.error("Couldn't post your comment. Try again.");
      throw err;
    }
  };

  return (
    <section aria-labelledby="comments-heading" className={cn('flex flex-col gap-5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="comments-heading"
          className="text-lg font-semibold tracking-[-0.01em] [font-stretch:90%]"
        >
          {total > 0 ? commentCountLabel(total) : 'Comments'}
        </h2>
        {total > 1 && (
          <Tabs value={order} onValueChange={(next) => setOrder(next as CommentOrder)}>
            <TabsList aria-label="Sort comments">
              <TabsTrigger value={CommentOrder.newest}>Newest</TabsTrigger>
              <TabsTrigger value={CommentOrder.oldest}>Oldest</TabsTrigger>
            </TabsList>
          </Tabs>
        )}
      </div>

      <CommentComposer label="Write a comment" pending={actions.isPosting} onSubmit={post} />

      {thread.isLoading ? (
        <div className="flex flex-col gap-5 py-2" aria-label="Loading comments">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-full max-w-md" />
              </div>
            </div>
          ))}
        </div>
      ) : thread.isError ? (
        <p className="text-sm text-muted-foreground">
          Comments didn't load.{' '}
          <Button variant="link" size="xs" className="px-0" onClick={() => void thread.refetch()}>
            Try again
          </Button>
        </p>
      ) : comments.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center">
          <MessagesSquare className="size-5 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">No comments yet. Start the discussion.</p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y">
          {comments.map((comment) => (
            <CommentThread key={comment.id} comment={comment} actions={actions} />
          ))}
        </ul>
      )}

      {thread.hasNextPage && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => void thread.fetchNextPage()}
          disabled={thread.isFetchingNextPage}
        >
          {thread.isFetchingNextPage ? 'Loading…' : 'Show more comments'}
        </Button>
      )}
    </section>
  );
};

export default CommentsSection;
