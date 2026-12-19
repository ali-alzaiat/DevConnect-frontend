import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { ChatResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { formatChatListTime, getMessagePreview } from '@/lib/chatUtils';

interface ChatListProps {
  chats: ChatResponseDto[];
  activeChatId: number | null;
  onSelect: (chatId: number) => void;
  /** Show only avatars and unread badges, to give the conversation more room. */
  collapsed?: boolean;
  /** More chats exist past the end of the list. */
  hasMore?: boolean;
  isLoadingMore?: boolean;
  /** Called when the user scrolls to the end of the list. */
  onLoadMore?: () => void;
}

const formatUnread = (count: number) => (count > 99 ? '99+' : String(count));

/** Row heights including the 4px gap: expanded rows have two lines of text. */
const ROW_HEIGHT = 68;
const COLLAPSED_ROW_HEIGHT = 60;

/** Start loading the next page when the last few rows come into view. */
const LOAD_MORE_ROWS_AHEAD = 5;

const ChatList = ({
  chats,
  activeChatId,
  onSelect,
  collapsed = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore
}: ChatListProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Only the rows on screen are rendered, so thousands of chats stay fast.
  // Every row has the same height, so nothing needs measuring.
  const virtualizer = useVirtualizer({
    count: chats.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => (collapsed ? COLLAPSED_ROW_HEIGHT : ROW_HEIGHT),
    getItemKey: (index) => chats[index].id,
    overscan: 6
  });

  useEffect(() => {
    virtualizer.measure();
  }, [collapsed, virtualizer]);

  const items = virtualizer.getVirtualItems();
  const lastVisibleIndex = items.at(-1)?.index ?? -1;
  useEffect(() => {
    if (!hasMore || isLoadingMore) return;
    if (lastVisibleIndex >= chats.length - LOAD_MORE_ROWS_AHEAD) onLoadMore?.();
  }, [lastVisibleIndex, chats.length, hasMore, isLoadingMore, onLoadMore]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <ul
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
        aria-label="Chats"
      >
        {items.map((item) => {
          const chat = chats[item.index];
          const online = !chat.isGroup && chat.members[0]?.online;
          const active = chat.id === activeChatId;
          return (
            <li
              key={item.key}
              className="absolute left-0 top-0 w-full pb-1"
              style={{ height: item.size, transform: `translateY(${item.start}px)` }}
            >
              <button
                type="button"
                onClick={() => onSelect(chat.id)}
                aria-current={active ? 'true' : undefined}
                aria-label={collapsed ? chat.name : undefined}
                title={collapsed ? chat.name : undefined}
                className={clsx(
                  'w-full h-full flex items-center rounded-lg text-left transition-colors',
                  collapsed ? 'justify-center p-2' : 'gap-3 p-3',
                  active ? 'bg-secondary' : 'hover:bg-accent/70'
                )}
              >
                <span className="relative shrink-0">
                  <InitialsAvatar
                    name={chat.name}
                    index={chat.id}
                    className="size-10"
                    textSize="text-sm"
                    hideTooltip
                  />
                  {online && (
                    <span
                      aria-label="Online"
                      className="absolute bottom-0 right-0 size-2.5 rounded-full bg-online ring-2 ring-background"
                    />
                  )}
                  {collapsed && chat.unreadCount > 0 && (
                    <span
                      aria-label={`${chat.unreadCount} unread`}
                      className="absolute -top-1 -right-1 bg-marker text-marker-foreground text-[10px] font-semibold rounded-full min-w-4.5 h-4.5 px-1 flex items-center justify-center ring-2 ring-background"
                    >
                      {formatUnread(chat.unreadCount)}
                    </span>
                  )}
                </span>
                {!collapsed && (
                  <>
                    <span className="min-w-0 flex-1">
                      <span
                        className={clsx(
                          'block text-sm truncate',
                          chat.unreadCount > 0 || active ? 'font-semibold' : 'font-medium'
                        )}
                      >
                        {chat.name}
                      </span>
                      <span className="block text-xs text-muted-foreground truncate">
                        {getMessagePreview(chat.lastMessage)}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] text-muted-foreground">
                        {formatChatListTime(chat.lastMessage?.createdAt ?? chat.updatedAt)}
                      </span>
                      {chat.unreadCount > 0 && (
                        <span className="bg-marker text-marker-foreground text-[10px] font-semibold rounded-full min-w-4.5 h-4.5 px-1.5 flex items-center justify-center">
                          {formatUnread(chat.unreadCount)}
                        </span>
                      )}
                    </span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {isLoadingMore && (
        <div className="py-2">
          <CustomSpinner />
        </div>
      )}
    </div>
  );
};

export default ChatList;
