import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { LogOut, Send } from 'lucide-react';
import type { ChatResponseDto, ChatMessageDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import ConfirmDialog from '@/components/general/ConfirmDialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatTyping, getChatStatus } from '@/lib/chatUtils';
import { LOAD_OLDER_THRESHOLD_PX } from '../constants';
import MessageBubble from './MessageBubble';

interface ChatConversationProps {
  chat: ChatResponseDto;
  messages: ChatMessageDto[];
  currentUserId: number | undefined;
  isLoading?: boolean;
  isError?: boolean;
  hasOlder?: boolean;
  isLoadingOlder?: boolean;
  onLoadOlder?: () => void;
  isSending?: boolean;
  onSend: (content: string) => void;
  /** Called on each keystroke in the message box, to tell others you're typing. */
  onTyping?: () => void;
  /** Names of the other members who are typing right now. */
  typingNames?: string[];
  onEdit?: (messageId: number, content: string) => void;
  onDelete?: (messageId: number) => void;
  /** Leave the chat. Only offered for groups. */
  onLeave?: () => void;
  isLeaving?: boolean;
}

/** Rough height of one message, used until it has been measured. */
const ESTIMATED_MESSAGE_HEIGHT = 64;

const ChatConversation = ({
  chat,
  messages,
  currentUserId,
  isLoading = false,
  isError = false,
  hasOlder = false,
  isLoadingOlder = false,
  onLoadOlder,
  isSending = false,
  onSend,
  onTyping,
  typingNames = [],
  onEdit,
  onDelete,
  onLeave,
  isLeaving = false
}: ChatConversationProps) => {
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const distanceFromBottom = useRef(0);
  const firstMessageId = messages[0]?.id;
  const lastMessageId = messages.at(-1)?.id;

  // Only the messages on screen (plus a few around them) are in the DOM, so a
  // long history stays fast. Heights are measured as messages render.
  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ESTIMATED_MESSAGE_HEIGHT,
    getItemKey: (index) => messages[index].id,
    overscan: 8,
    paddingStart: 16,
    paddingEnd: 8
  });

  // Follow the conversation when a new message arrives, not when older ones load
  useEffect(() => {
    if (messages.length === 0) return;
    virtualizer.scrollToIndex(messages.length - 1, { align: 'end' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on a new last message
  }, [lastMessageId, chat.id]);

  // When older messages are added above, keep the same messages on screen
  // instead of letting the view jump
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight - distanceFromBottom.current;
  }, [firstMessageId]);

  const canLoadOlder = hasOlder && !isLoadingOlder && messages.length > 0;

  // A first page too short to scroll can't trigger loading by scrolling
  useEffect(() => {
    const container = scrollRef.current;
    if (!canLoadOlder || !container) return;
    if (container.scrollHeight > 0 && container.scrollHeight <= container.clientHeight) {
      onLoadOlder?.();
    }
  }, [canLoadOlder, firstMessageId, onLoadOlder]);

  const send = () => {
    const content = draft.trim();
    if (!content || isSending) return;
    onSend(content);
    setDraft('');
  };

  const typing = formatTyping(typingNames);

  return (
    <section className="relative flex-1 flex flex-col min-w-0 bg-card border rounded-xl shadow-xs">
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border">
        <InitialsAvatar
          name={chat.name}
          index={chat.id}
          className="size-8"
          textSize="text-xs"
          hideTooltip
        />
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-semibold truncate">{chat.name}</span>
          <span className="block text-xs text-muted-foreground">{getChatStatus(chat)}</span>
        </span>
        {chat.isGroup && onLeave && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmLeave(true)}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut />
            Leave group
          </Button>
        )}
      </header>
      {isLoadingOlder && (
        <p
          className="absolute top-16 left-1/2 -translate-x-1/2 z-10 rounded-full bg-card border border-border px-3 py-1 text-xs text-muted-foreground shadow-sm"
          role="status"
        >
          Loading earlier messages...
        </p>
      )}
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          distanceFromBottom.current = el.scrollHeight - el.scrollTop;
          if (canLoadOlder && el.scrollTop < LOAD_OLDER_THRESHOLD_PX) onLoadOlder?.();
        }}
        className="flex-1 min-h-0 overflow-y-auto"
        aria-label="Messages"
      >
        {isLoading ? (
          <CustomSpinner />
        ) : isError ? (
          <EmptyContent title="Couldn't load messages" description="Please try again later." />
        ) : messages.length === 0 ? (
          <EmptyContent
            title="No messages yet"
            description="Say hello to start the conversation."
          />
        ) : (
          <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
            {virtualizer.getVirtualItems().map((item) => {
              const message = messages[item.index];
              const mine = message.author?.id === currentUserId;
              return (
                <div
                  key={item.key}
                  data-index={item.index}
                  ref={virtualizer.measureElement}
                  className="absolute left-0 top-0 w-full px-4 pb-2"
                  style={{ transform: `translateY(${item.start}px)` }}
                >
                  <MessageBubble
                    message={message}
                    mine={mine}
                    showAuthor={chat.isGroup && !mine}
                    editing={editingId === message.id}
                    onStartEdit={onEdit && (() => setEditingId(message.id))}
                    onCancelEdit={() => setEditingId(null)}
                    onSaveEdit={(content) => {
                      onEdit?.(message.id, content);
                      setEditingId(null);
                    }}
                    onDelete={onDelete && (() => setPendingDelete(message.id))}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
      <p className="h-5 px-4 text-xs text-muted-foreground italic truncate" aria-live="polite">
        {typing}
      </p>
      <footer className="flex items-center gap-2 border-t border-border p-3">
        <Input
          placeholder="Type a message..."
          aria-label="Message"
          value={draft}
          maxLength={4000}
          onChange={(e) => {
            setDraft(e.target.value);
            if (e.target.value.trim()) onTyping?.();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <Button
          size="icon"
          aria-label="Send message"
          disabled={!draft.trim() || isSending}
          onClick={send}
        >
          <Send />
        </Button>
      </footer>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete message?"
        description="Everyone in the chat will see that a message was deleted. This can't be undone."
        confirmText="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete !== null) onDelete?.(pendingDelete);
          setPendingDelete(null);
        }}
      />
      <ConfirmDialog
        open={confirmLeave}
        title={`Leave ${chat.name}?`}
        description="You'll stop getting its messages and it will disappear from your chats. Someone in the group would have to add you to a new chat."
        confirmText="Leave group"
        isPending={isLeaving}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => {
          onLeave?.();
          setConfirmLeave(false);
        }}
      />
    </section>
  );
};

export default ChatConversation;
