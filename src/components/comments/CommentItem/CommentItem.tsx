import { useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';
import { Pencil, Reply, Trash2 } from 'lucide-react';
import type { CommentReplyDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import ConfirmDialog from '@/components/general/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import CommentComposer from '../CommentComposer/CommentComposer';

type CommentItemProps = {
  comment: CommentReplyDto;
  onEdit: (id: number, body: string) => Promise<unknown>;
  onDelete: (id: number) => Promise<unknown>;
  /** Shown on top-level comments; replies reply to their thread instead */
  onReply?: () => void;
  editPending?: boolean;
  deletePending?: boolean;
  /** Replies, rendered under the comment */
  children?: ReactNode;
  className?: string;
};

/** One comment: who wrote it and when, its Markdown body and what you can do with it. */
const CommentItem = ({
  comment,
  onEdit,
  onDelete,
  onReply,
  editPending,
  deletePending,
  children,
  className
}: CommentItemProps) => {
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const name = comment.author?.name ?? 'Deleted account';

  const save = async (body: string) => {
    try {
      await onEdit(comment.id, body);
      setEditing(false);
    } catch (err) {
      toast.error("Couldn't save your edit. Try again.");
      throw err;
    }
  };

  const remove = async () => {
    try {
      await onDelete(comment.id);
      setConfirmOpen(false);
    } catch {
      toast.error("Couldn't delete the comment. Try again.");
    }
  };

  return (
    <li className={cn('flex gap-3', className)} id={`comment-${comment.id}`}>
      {comment.deleted ? (
        <span
          aria-hidden="true"
          className="mt-0.5 size-8 shrink-0 rounded-full border border-dashed"
        />
      ) : (
        <InitialsAvatar
          name={name}
          index={comment.author?.id ?? 0}
          className="mt-0.5 size-8 shrink-0"
          textSize="text-[11px]"
          hideTooltip
        />
      )}
      <div className="min-w-0 flex-1">
        {comment.deleted ? (
          <p className="py-1 text-sm text-muted-foreground italic">This comment was deleted.</p>
        ) : (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="font-medium">{name}</span>
              <time dateTime={comment.createdAt} className="text-xs text-muted-foreground">
                {timeAgo(comment.createdAt)}
              </time>
              {comment.editedAt && (
                <span
                  className="text-xs text-muted-foreground"
                  title={`Edited ${timeAgo(comment.editedAt)}`}
                >
                  (edited)
                </span>
              )}
            </p>
            {editing ? (
              <CommentComposer
                label="Edit your comment"
                initialValue={comment.body}
                submitLabel="Save"
                pending={editPending}
                onSubmit={save}
                onCancel={() => setEditing(false)}
                autoFocus
                className="mt-2"
              />
            ) : (
              <div className="prose-dc prose-comment mt-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{comment.body}</ReactMarkdown>
              </div>
            )}
            {!editing && (onReply || comment.canEdit || comment.canDelete) && (
              <div className="-ml-2 mt-1 flex items-center gap-0.5 text-muted-foreground">
                {onReply && (
                  <Button variant="ghost" size="xs" onClick={onReply}>
                    <Reply /> Reply
                  </Button>
                )}
                {comment.canEdit && (
                  <Button variant="ghost" size="xs" onClick={() => setEditing(true)}>
                    <Pencil /> Edit
                  </Button>
                )}
                {comment.canDelete && (
                  <Button
                    variant="ghost"
                    size="xs"
                    className="hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setConfirmOpen(true)}
                  >
                    <Trash2 /> Delete
                  </Button>
                )}
              </div>
            )}
          </>
        )}
        {children}
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Delete this comment?"
        description={
          comment.parentId === null
            ? 'Its text goes away for everyone. If it has replies, they stay and the comment shows as deleted.'
            : 'The reply goes away for everyone.'
        }
        confirmText="Delete"
        isPending={deletePending}
        onConfirm={remove}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
};

export default CommentItem;
