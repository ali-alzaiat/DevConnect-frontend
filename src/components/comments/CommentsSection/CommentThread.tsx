import { useState } from 'react';
import { toast } from 'sonner';
import type { CommentResponseDto } from '@/api/model';
import { Button } from '@/components/ui/button';
import { mergeReplies } from '@/lib/commentUtils';
import { useCommentReplies, type useCommentActions } from '@/hooks/api/useComments';
import CommentItem from '../CommentItem/CommentItem';
import CommentComposer from '../CommentComposer/CommentComposer';

type CommentThreadProps = {
  comment: CommentResponseDto;
  actions: ReturnType<typeof useCommentActions>;
};

/** A top-level comment with its replies, a "show more replies" link and a reply box. */
const CommentThread = ({ comment, actions }: CommentThreadProps) => {
  const [replying, setReplying] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const more = useCommentReplies(comment.id, showAll);

  const replies = mergeReplies(
    comment.replies,
    more.data?.pages.map((page) => page.data ?? []) ?? []
  );
  const hidden = comment.replyCount - replies.length;

  const reply = async (body: string) => {
    try {
      await actions.post(body, comment.id);
      setReplying(false);
    } catch (err) {
      toast.error("Couldn't post your reply. Try again.");
      throw err;
    }
  };

  const loadMore = () => (showAll ? void more.fetchNextPage() : setShowAll(true));

  return (
    <CommentItem
      comment={comment}
      onEdit={actions.edit}
      onDelete={actions.remove}
      onReply={() => setReplying(true)}
      editPending={actions.isEditing}
      deletePending={actions.isRemoving}
      className="py-4"
    >
      {(replies.length > 0 || replying) && (
        <ul
          className="mt-3 flex flex-col gap-4 border-l-2 pl-4"
          aria-label={`Replies to ${comment.author?.name ?? 'a deleted comment'}`}
        >
          {replies.map((r) => (
            <CommentItem
              key={r.id}
              comment={r}
              onEdit={actions.edit}
              onDelete={actions.remove}
              editPending={actions.isEditing}
              deletePending={actions.isRemoving}
            />
          ))}
          {hidden > 0 && (
            <li>
              <Button
                variant="link"
                size="xs"
                className="px-0"
                onClick={loadMore}
                disabled={more.isFetching}
              >
                {more.isFetching
                  ? 'Loading replies…'
                  : `Show ${hidden} more ${hidden === 1 ? 'reply' : 'replies'}`}
              </Button>
            </li>
          )}
          {replying && (
            <li>
              <CommentComposer
                label={`Reply to ${comment.author?.name ?? 'this thread'}`}
                placeholder="Write a reply"
                submitLabel="Reply"
                pending={actions.isPosting}
                onSubmit={reply}
                onCancel={() => setReplying(false)}
                autoFocus
              />
            </li>
          )}
        </ul>
      )}
    </CommentItem>
  );
};

export default CommentThread;
