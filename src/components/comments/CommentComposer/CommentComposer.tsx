import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { COMMENT_MAX_LENGTH } from '../constants';

type CommentComposerProps = {
  /** Resolves when saved; the box clears. Rejects to keep the text for another try. */
  onSubmit: (body: string) => Promise<unknown>;
  onCancel?: () => void;
  initialValue?: string;
  submitLabel?: string;
  placeholder?: string;
  pending?: boolean;
  autoFocus?: boolean;
  /** Screen reader label for the text box */
  label: string;
  className?: string;
};

/** A Markdown text box for writing, replying to and editing comments. Ctrl/Cmd+Enter sends. */
const CommentComposer = ({
  onSubmit,
  onCancel,
  initialValue = '',
  submitLabel = 'Comment',
  placeholder = 'Add to the discussion',
  pending = false,
  autoFocus = false,
  label,
  className
}: CommentComposerProps) => {
  const [body, setBody] = useState(initialValue);
  const hintId = useId();
  const trimmed = body.trim();
  const tooLong = trimmed.length > COMMENT_MAX_LENGTH;
  const canSend = trimmed.length > 0 && !tooLong && !pending && trimmed !== initialValue.trim();

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    try {
      await onSubmit(trimmed);
      setBody('');
    } catch {
      // The caller shows the error; the text stays so nothing is lost
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send();
    if (e.key === 'Escape' && onCancel) onCancel();
  };

  return (
    <form onSubmit={send} className={cn('flex flex-col gap-2', className)}>
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={label}
        aria-describedby={hintId}
        aria-invalid={tooLong || undefined}
        autoFocus={autoFocus}
        className="min-h-20 max-h-80 bg-card text-sm"
      />
      <div className="flex flex-wrap items-center gap-2">
        <p id={hintId} className="mr-auto text-xs text-muted-foreground">
          {tooLong ? (
            <span className="text-destructive">
              {(trimmed.length - COMMENT_MAX_LENGTH).toLocaleString()} characters over the limit
            </span>
          ) : (
            <>
              Markdown works. <Kbd>Ctrl</Kbd> <Kbd>Enter</Kbd> to send
            </>
          )}
        </p>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" disabled={!canSend}>
          {pending ? 'Sending…' : submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default CommentComposer;
