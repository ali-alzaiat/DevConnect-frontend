import { useState } from 'react';
import { useNavigate } from 'react-router';
import { keepPreviousData } from '@tanstack/react-query';
import { ArrowRight, Loader2, Moon, Plus, Search, Settings2, Sun, UserRound } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from '../ui/command';
import KindIcon from '../general/KindIcon';
import { cn } from '@/lib/utils';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useSearch } from '@/api/generated/search/search';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import {
  COMMAND_SEARCH_LIMIT,
  MIN_SEARCH_LENGTH,
  SERVER_RESULT_PREFIX,
  commandMenuFilter,
  toCommandResultGroups
} from '@/lib/commandSearch';
import { createItems, peopleNav, workspaceNav } from './constants';
import type { CommandResult } from './types';

type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Jump anywhere or start something new from the keyboard (Ctrl K or ⌘K). */
const CommandMenu = ({ open, onOpenChange }: CommandMenuProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { resolved, toggle } = useResolvedTheme();

  const run = (action: () => void) => {
    onOpenChange(false);
    setQuery('');
    action();
  };

  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, 200);
  const searchEnabled = open && debounced.length >= MIN_SEARCH_LENGTH;
  const { data: user } = useCheckLoginStatus();
  const { data, isFetching, isError, isPlaceholderData } = useSearch(
    { q: debounced, limit: COMMAND_SEARCH_LIMIT },
    { query: { enabled: searchEnabled, placeholderData: keepPreviousData, staleTime: 30_000 } }
  );
  // Previous results stay on screen while the next ones load, but never once
  // the box is cleared or shortened below the minimum.
  // Profiles (GET /v1/user/id/:id) and Explore's People tab are admin-only,
  // so other people's names would lead nowhere.
  const isAdmin = user?.role === 'ADMIN';
  const groups =
    trimmed.length >= MIN_SEARCH_LENGTH && searchEnabled
      ? toCommandResultGroups(data, debounced).filter((g) => g.kind !== 'person' || isAdmin)
      : [];
  const searching = trimmed.length >= MIN_SEARCH_LENGTH && (isFetching || trimmed !== debounced);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search DevConnect"
      description="Jump to a page, create something, or search everything."
      showCloseButton={false}
      filter={commandMenuFilter}
    >
      <CommandInput
        placeholder="Jump to a page or search everything"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList className="max-h-[min(440px,60vh)]">
        <CommandEmpty>Nothing matches. Press Enter on a search below.</CommandEmpty>
        {trimmed && (
          <CommandGroup heading="Search">
            <CommandItem
              value={`${SERVER_RESULT_PREFIX}explore`}
              onSelect={() => run(() => navigate(`/explore?q=${encodeURIComponent(trimmed)}`))}
            >
              {searching ? <Loader2 className="animate-spin" /> : <Search />}
              <span className="truncate">Search everything for “{trimmed}”</span>
              {searching && (
                <span className="sr-only" role="status">
                  Searching
                </span>
              )}
            </CommandItem>
            {!isError &&
              searchEnabled &&
              !searching &&
              !isPlaceholderData &&
              data &&
              groups.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-muted-foreground">
                  No articles, snippets, projects or people match yet.
                </p>
              )}
            {isError && searchEnabled && !searching && (
              <p className="px-2 py-1.5 text-xs text-muted-foreground">
                Live results are unavailable right now. Press Enter to search on Explore.
              </p>
            )}
          </CommandGroup>
        )}
        {groups.map((group) => (
          <CommandGroup
            key={group.kind}
            heading={group.heading}
            // Results for the previous query stay visible but faded until the new ones arrive.
            className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}
          >
            {group.items.map((item) => (
              <ResultItem
                key={item.value}
                item={item}
                onSelect={() => run(() => navigate(item.path))}
              />
            ))}
            {group.total > group.items.length && (
              <CommandItem
                value={`${SERVER_RESULT_PREFIX}${group.kind}:all`}
                onSelect={() => run(() => navigate(group.seeAllPath))}
                className="text-muted-foreground"
              >
                <ArrowRight />
                See all {group.total} {group.heading.toLowerCase()}
              </CommandItem>
            )}
          </CommandGroup>
        ))}
        <CommandGroup heading="Go to">
          {[...workspaceNav, ...peopleNav].map((item) => (
            <CommandItem key={item.path} onSelect={() => run(() => navigate(item.path))}>
              <item.icon />
              {item.name}
            </CommandItem>
          ))}
          <CommandItem onSelect={() => run(() => navigate('/profile'))}>
            <UserRound />
            Profile
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/settings'))}>
            <Settings2 />
            Preferences
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Create">
          {createItems.map((item) => (
            <CommandItem
              key={item.path}
              value={`new ${item.name}`}
              onSelect={() => run(() => navigate(item.path))}
            >
              <Plus />
              New {item.name.toLowerCase()}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Appearance">
          <CommandItem onSelect={() => run(toggle)}>
            {resolved === 'dark' ? <Sun /> : <Moon />}
            {resolved === 'dark' ? 'Use light theme' : 'Use dark theme'}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

type ResultItemProps = {
  item: CommandResult;
  onSelect: () => void;
};

/** One search hit: kind glyph, title, and a short line of context. */
const ResultItem = ({ item, onSelect }: ResultItemProps) => (
  <CommandItem value={item.value} onSelect={onSelect}>
    {item.kind === 'person' ? (
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted">
        <UserRound className="size-3.5" />
      </span>
    ) : (
      <KindIcon kind={item.kind} size="sm" />
    )}
    <span className="min-w-0 flex-1 truncate">{item.label}</span>
    {item.detail && (
      <span className="hidden max-w-[45%] truncate text-xs text-muted-foreground sm:inline">
        {item.detail}
      </span>
    )}
  </CommandItem>
);

export default CommandMenu;
