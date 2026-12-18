import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Send } from 'lucide-react';
import type { ChatResponseDto, MessageResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useOnVisible } from '@/hooks/useOnVisible';
import { formatMessageTime, getChatStatus } from '@/lib/chatUtils';

interface ChatConversationProps {
  chat: ChatResponseDto;
  messages: MessageResponseDto[];
  currentUserId: number | undefined;
  isLoading?: boolean;
  isError?: boolean;
  hasOlder?: boolean;
  isLoadingOlder?: boolean;
  onLoadOlder?: () => void;
  isSending?: boolean;
  onSend: (content: string) => void;
}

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
  onSend
}: ChatConversationProps) => {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const distanceFromBottom = useRef(0);
  const firstMessageId = messages[0]?.id;
  const lastMessageId = messages.at(-1)?.id;

  // Follow the conversation when a new message arrives, not when older ones load
  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ block: 'end' });
  }, [lastMessageId, chat.id]);

  // When older messages are added above, keep the same messages on screen
  // instead of letting the view jump
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight - distanceFromBottom.current;
  }, [firstMessageId]);

  // Load older messages automatically when the user scrolls near the top
  const topRef = useOnVisible<HTMLDivElement>(() => onLoadOlder?.(), {
    enabled: hasOlder && !isLoadingOlder && messages.length > 0,
    root: scrollRef
  });

  const send = () => {
    const content = draft.trim();
    if (!content || isSending) return;
    onSend(content);
    setDraft('');
  };

  return (
    <section className="flex-1 flex flex-col min-w-0 bg-surface border border-subtle rounded-xl">
      <header className="flex items-center gap-3 px-4 py-3 border-b border-subtle">
        <InitialsAvatar
          name={chat.name}
          index={chat.id}
          className="size-8"
          textSize="text-xs"
          hideTooltip
        />
        <span>
          <span className="block text-sm font-semibold">{chat.name}</span>
          <span className="block text-xs text-muted">{getChatStatus(chat)}</span>
        </span>
      </header>
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          distanceFromBottom.current = el.scrollHeight - el.scrollTop;
        }}
        className="flex-1 flex flex-col gap-2 p-4 overflow-y-auto"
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
          <>
            {hasOlder && <div ref={topRef} aria-hidden />}
            {hasOlder && (
              <Button
                variant="ghost"
                size="sm"
                className="self-center"
                disabled={isLoadingOlder}
                onClick={onLoadOlder}
              >
                {isLoadingOlder ? 'Loading...' : 'Load earlier messages'}
              </Button>
            )}
            {messages.map((message) => {
              const mine = message.author?.id === currentUserId;
              return (
                <div
                  key={message.id}
                  className={clsx(
                    'max-w-[70%] rounded-xl px-3 py-2 text-sm',
                    mine ? 'self-end bg-brand text-on-brand' : 'self-start bg-sunken text-primary'
                  )}
                >
                  {chat.isGroup && !mine && (
                    <p className="text-[11px] font-semibold text-muted">
                      {message.author?.name ?? 'Deleted user'}
                    </p>
                  )}
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  <p className={clsx('mt-1 text-[10px]', mine ? 'text-on-brand/70' : 'text-muted')}>
                    {formatMessageTime(message.createdAt)}
                  </p>
                </div>
              );
            })}
          </>
        )}
        <div ref={bottomRef} />
      </div>
      <footer className="flex items-center gap-2 border-t border-subtle p-3">
        <Input
          placeholder="Type a message..."
          aria-label="Message"
          value={draft}
          maxLength={4000}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <button
          type="button"
          aria-label="Send message"
          className="shrink-0 size-9 rounded-md bg-brand text-on-brand flex items-center justify-center hover:bg-brand-hover transition-colors disabled:opacity-50"
          disabled={!draft.trim() || isSending}
          onClick={send}
        >
          <Send className="size-4" />
        </button>
      </footer>
    </section>
  );
};

export default ChatConversation;
