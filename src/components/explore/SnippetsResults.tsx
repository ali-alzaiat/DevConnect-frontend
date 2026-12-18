import { Braces } from 'lucide-react';
import SnippetCard from '@/components/snippets/SnippetCard/SnippetCard';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useGetAllSnippetsInfinite } from '@/api/generated/snippets/snippets';
import LoadMore from '@/components/general/LoadMore';
import { cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';
import { cn } from '@/lib/utils';
import { ResultsGrid } from './ResultsGrid';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const SnippetsResults = ({ query }: ResultsProps) => {
  const {
    data,
    isLoading,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage
  } = useGetAllSnippetsInfinite(
    { limit: PAGE_SIZE, q: query || undefined },
    { query: cursorPageOptions }
  );

  if (isLoading) return <CustomSpinner />;
  const items = flattenPages(data);
  if (isError || items.length === 0)
    return (
      <EmptyContent
        icon={<Braces />}
        title={isError ? "Snippets didn't load" : 'No snippets found'}
        description={
          isError
            ? 'Check your connection and try again.'
            : query
              ? `Nothing matches "${query}". Try a shorter or different word.`
              : 'There are no snippets yet.'
        }
      />
    );

  return (
    // Earlier results stay on screen, dimmed, while a new search loads
    <div
      aria-busy={isPlaceholderData}
      className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}
    >
      <ResultsGrid>
        {items.map((snippet) => (
          <SnippetCard key={snippet.id} snippet={snippet} previewLines={5} />
        ))}
      </ResultsGrid>
      <LoadMore
        shown={items.length}
        total={totalFromPages(data)}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => void fetchNextPage()}
        noun="snippets"
      />
    </div>
  );
};

export default SnippetsResults;
