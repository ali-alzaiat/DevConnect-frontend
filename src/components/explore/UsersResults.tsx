import { Link } from 'react-router';
import { UsersRound } from 'lucide-react';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useFindAllUsersInfinite } from '@/api/generated/users/users';
import LoadMore from '@/components/general/LoadMore';
import { cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';
import { cn } from '@/lib/utils';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const UsersResults = ({ query }: ResultsProps) => {
  const {
    data,
    isLoading,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage
  } = useFindAllUsersInfinite(
    { limit: PAGE_SIZE, q: query || undefined },
    { query: cursorPageOptions }
  );

  if (isLoading) return <CustomSpinner />;
  const items = flattenPages(data);
  if (isError || items.length === 0)
    return (
      <EmptyContent
        icon={<UsersRound />}
        title={isError ? "People didn't load" : 'No people found'}
        description={
          isError
            ? 'Check your connection and try again.'
            : query
              ? `Nothing matches "${query}". Try a shorter or different word.`
              : 'There are no people yet.'
        }
      />
    );

  return (
    // Earlier results stay on screen, dimmed, while a new search loads
    <div
      aria-busy={isPlaceholderData}
      className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}
    >
      <ul className="max-w-3xl divide-y border-y">
        {items.map((user) => (
          <li key={user.id}>
            <Link
              to={`/users/${user.id}`}
              className="flex items-center gap-3 px-1 py-3 outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent"
            >
              <InitialsAvatar name={user.name} index={user.id} className="size-9" hideTooltip />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
              </span>
              {user.role === 'ADMIN' && (
                <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                  Admin
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <LoadMore
        shown={items.length}
        total={totalFromPages(data)}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => void fetchNextPage()}
        noun="people"
      />
    </div>
  );
};

export default UsersResults;
