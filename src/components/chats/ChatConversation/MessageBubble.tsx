import { useState } from 'react';
import clsx from 'clsx';
import { Pencil, Trash2 } from 'lucide-react';
import type { ChatMessageDto } from '@/api/model';
import { Textarea } from '@/components/ui/textarea';
import { formatMessageTime } from '@/lib/chatUtils';

interface MessageBubbleProps {
  message: ChatMessageDto;
  mine: boolean;
  showAuthor: boolean;
  editing: boolean;
  onStartEdit?: () => void;
  onCancelEdit?: () => void;
  onSaveEdit?: (content: string) => void;
  onDelete?: () => void;
}

const actionClass =
  'size-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition-colors';

/** One message. Your own messages get edit and delete buttons on hover or focus. */
const MessageBubble = ({
  message,
  mine,
  showAuthor,
  editing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete
}: MessageBubbleProps) => {
  const [draft, setDraft] = useState(message.content);
  const canChange = mine && !message.deleted && !editing && (onStartEdit || onDelete);

  const save = () => {
    const content = draft.trim();
    if (!content) return;
    if (content === message.content) onCancelEdit?.();
    else onSaveEdit?.(content);
  };

  return (
    <div className={clsx('group flex items-center gap-1', mine ? 'justify-end' : 'justify-start')}>
      {canChange && (
        <div className="flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          {onStartEdit && (
            <button
              type="button"
              aria-label="Edit message"
              title="Edit"
              className={actionClass}
              onClick={onStartEdit}
            >
              <Pencil className="size-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              aria-label="Delete message"
              title="Delete"
              className={actionClass}
              onClick={onDelete}
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </div>
      )}
      <div
        className={clsx(
          'max-w-[70%] rounded-2xl px-3.5 py-2 text-sm',
          editing && 'w-[70%]',
          mine
            ? 'rounded-br-md bg-primary text-primary-foreground'
            : 'rounded-bl-md bg-muted text-foreground'
        )}
      >
        {showAuthor && (
          <p className="text-[11px] font-semibold text-muted-foreground">
            {message.author?.name ?? 'Deleted user'}
          </p>
        )}
        {editing ? (
          <div className="flex flex-col gap-1">
            <Textarea
              aria-label="Edit message"
              value={draft}
              maxLength={4000}
              autoFocus
              className="min-h-0 max-h-40 resize-none bg-card text-foreground text-sm"
              onFocus={(e) => e.currentTarget.setSelectionRange(draft.length, draft.length)}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  save();
                }
                if (e.key === 'Escape') onCancelEdit?.();
              }}
            />
            <p className="text-[10px] text-primary-foreground/80">
              Enter to save, Shift+Enter for a new line, Esc to cancel
            </p>
          </div>
        ) : message.deleted ? (
          <p
            className={clsx(
              'italic',
              mine ? 'text-primary-foreground/80' : 'text-muted-foreground'
            )}
          >
            This message was deleted
          </p>
        ) : (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        )}
        <p
          className={clsx(
            'mt-1 text-[10px]',
            mine ? 'text-primary-foreground/70' : 'text-muted-foreground'
          )}
        >
          {formatMessageTime(message.createdAt)}
          {message.editedAt && !message.deleted && ' · edited'}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;
