import { useEffect, useState } from 'react';
import { MessagesSquare, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import clsx from 'clsx';
import Header from '../general/header';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { Input } from '@/components/ui/input';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import type { ChatResponseDto } from '@/api/model';
import { useChatList } from '@/hooks/api/useChatList';
import { useChatMessages } from '@/hooks/api/useChatMessages';
import { useSendChatMessage } from '@/hooks/api/useSendChatMessage';
import { useMarkChatRead } from '@/hooks/api/useMarkChatRead';
import {
  useDeleteChatMessage,
  useEditChatMessage,
  useLeaveGroupChat
} from '@/hooks/api/useChatMessageActions';
import { useNotifyTyping, useTypingUserIds } from '@/hooks/api/useChatTyping';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useDocumentVisible } from '@/hooks/useDocumentVisible';
import { flattenChatPages, flattenMessagePages } from '@/lib/chatUtils';
import ChatList from './ChatList/ChatList';
import ChatConversation from './ChatConversation/ChatConversation';
import NewChatDialog from './NewChatDialog/NewChatDialog';
import { CHAT_LIST_COLLAPSED_KEY } from './constants';

// The layout's content area grows with its content, so the page pins its own
// height to the viewport (minus the content area's py-6). That keeps the
// message list scrolling inside its panel instead of growing the whole page.
const CONTAINER_CLASS = 'chats-container flex flex-col h-[calc(100dvh-3rem)]';

const Chats = () => {
  const { data: user } = useCheckLoginStatus();
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim(), 300);
  const chatList = useChatList(q);
  const chats = flattenChatPages(chatList.data);
  // The unfiltered list stays cached while searching, so the open chat can
  // still be found there when a search hides it
  const allChats = flattenChatPages(useChatList().data);

  const [selectedChat, setSelectedChat] = useState<ChatResponseDto | null>(null);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [listCollapsed, setListCollapsed] = useState(
    () => localStorage.getItem(CHAT_LIST_COLLAPSED_KEY) === 'true'
  );
  const visible = useDocumentVisible();

  useEffect(() => {
    localStorage.setItem(CHAT_LIST_COLLAPSED_KEY, String(listCollapsed));
  }, [listCollapsed]);

  const toggleList = () => setListCollapsed((collapsed) => !collapsed);

  // The open chat stays open while searching, even if the search hides it.
  // Until the user picks one, the most recent chat is shown.
  const findChat = (id: number) =>
    chats.find((chat) => chat.id === id) ?? allChats.find((chat) => chat.id === id);
  const activeChat = selectedChat
    ? (findChat(selectedChat.id) ?? selectedChat)
    : (allChats[0] ?? null);
  const activeChatId = activeChat?.id ?? null;

  const messagesQuery = useChatMessages(activeChatId);
  const messages = flattenMessagePages(messagesQuery.data);
  const lastMessageId = messages.at(-1)?.id;
  const { mutate: sendMessage, isPending: isSending } = useSendChatMessage();
  const { mutate: markRead } = useMarkChatRead();
  const { mutate: editMessage } = useEditChatMessage();
  const { mutate: deleteMessage } = useDeleteChatMessage();
  const { mutate: leaveChat, isPending: isLeaving } = useLeaveGroupChat();
  const notifyTyping = useNotifyTyping(activeChatId);
  const typingIds = useTypingUserIds(activeChatId);
  const typingNames = (activeChat?.members ?? [])
    .filter((member) => typingIds.includes(member.id))
    .map((member) => member.name);

  // Clear the badge of the open chat, but only while the user can see it, and
  // only up to the newest message on screen so later arrivals stay unread
  const activeUnread = activeChat?.unreadCount ?? 0;
  useEffect(() => {
    if (activeChatId === null || activeUnread === 0 || !visible || !lastMessageId) return;
    markRead({ id: activeChatId, data: { lastMessageId } });
  }, [activeChatId, activeUnread, visible, lastMessageId, markRead]);

  const selectChat = (chatId: number) => setSelectedChat(findChat(chatId) ?? null);

  const header = (
    <>
      <Breadcrumbs items={[{ label: 'Chats' }]} />
      <Header
        title="Chats"
        description="Message your teammates in real time."
        buttonText="New chat"
        onClickHandler={() => setNewChatOpen(true)}
      />
      <NewChatDialog
        open={newChatOpen}
        onOpenChange={setNewChatOpen}
        onCreated={(chat) => {
          setSearch('');
          setSelectedChat(chat);
        }}
      />
    </>
  );

  const searching = q.length > 0;

  if (chatList.isLoading && !searching) {
    return (
      <div className={CONTAINER_CLASS}>
        {header}
        <CustomSpinner />
      </div>
    );
  }

  if (chatList.isError) {
    return (
      <div className={CONTAINER_CLASS}>
        {header}
        <EmptyContent
          title="Something went wrong"
          description="Failed to load chats. Please try again later."
        />
      </div>
    );
  }

  if (!searching && !search && chats.length === 0 && !activeChat) {
    return (
      <div className={CONTAINER_CLASS}>
        {header}
        <EmptyContent
          icon={<MessagesSquare />}
          title="No chats yet"
          description="Start a conversation with a teammate."
        />
      </div>
    );
  }

  return (
    <div className={CONTAINER_CLASS}>
      {header}
      <div className="flex flex-1 min-h-0 gap-4 px-3 pb-4">
        <aside
          className={clsx(
            'shrink-0 flex flex-col gap-1 min-h-0 transition-[width] duration-200',
            listCollapsed ? 'w-16' : 'w-72'
          )}
        >
          <div className={clsx('flex items-center gap-1', listCollapsed && 'justify-center')}>
            {!listCollapsed && (
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted" />
                <Input
                  placeholder="Search chats"
                  aria-label="Search chats"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8"
                />
              </div>
            )}
            <button
              type="button"
              onClick={toggleList}
              aria-label={listCollapsed ? 'Expand chat list' : 'Collapse chat list'}
              aria-expanded={!listCollapsed}
              title={listCollapsed ? 'Expand chat list' : 'Collapse chat list'}
              className="shrink-0 size-8 rounded-md flex items-center justify-center text-muted hover:bg-surface-hover hover:text-primary transition-colors"
            >
              {listCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
          </div>
          {chatList.isLoading ? (
            <CustomSpinner />
          ) : chats.length === 0 ? (
            <p className="text-sm text-muted p-3">No chats match "{q}".</p>
          ) : (
            <ChatList
              chats={chats}
              activeChatId={activeChatId}
              onSelect={selectChat}
              collapsed={listCollapsed}
              hasMore={chatList.hasNextPage}
              isLoadingMore={chatList.isFetchingNextPage}
              onLoadMore={() => void chatList.fetchNextPage()}
            />
          )}
        </aside>
        {activeChat ? (
          <ChatConversation
            key={activeChat.id}
            chat={activeChat}
            messages={messages}
            currentUserId={user?.id}
            isLoading={messagesQuery.isLoading}
            isError={messagesQuery.isError}
            hasOlder={messagesQuery.hasNextPage}
            isLoadingOlder={messagesQuery.isFetchingNextPage}
            onLoadOlder={() => void messagesQuery.fetchNextPage()}
            isSending={isSending}
            onSend={(content) => sendMessage({ id: activeChat.id, data: { content } })}
            onTyping={notifyTyping}
            typingNames={typingNames}
            onEdit={(messageId, content) =>
              editMessage({ id: activeChat.id, messageId, data: { content } })
            }
            onDelete={(messageId) => deleteMessage({ id: activeChat.id, messageId })}
            onLeave={() =>
              leaveChat({ id: activeChat.id }, { onSuccess: () => setSelectedChat(null) })
            }
            isLeaving={isLeaving}
          />
        ) : (
          <section className="flex-1 flex items-center justify-center bg-surface border border-subtle rounded-xl">
            <EmptyContent
              title="Select a chat"
              description="Pick a conversation to start messaging."
            />
          </section>
        )}
      </div>
    </div>
  );
};

export default Chats;
