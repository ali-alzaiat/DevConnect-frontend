import { NotebookPen } from 'lucide-react';
import ArticleRow from '@/components/articles/ArticleRow/ArticleRow';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useGetAllArticlesInfinite } from '@/api/generated/articles/articles';
import LoadMore from '@/components/general/LoadMore';
import { cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';
import { cn } from '@/lib/utils';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const ArticlesResults = ({ query }: ResultsProps) => {
  const {
    data,
    isLoading,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage
  } = useGetAllArticlesInfinite(
    { limit: PAGE_SIZE, q: query || undefined },
    { query: cursorPageOptions }
  );

  if (isLoading) return <CustomSpinner />;
  const items = flattenPages(data);
  if (isError || items.length === 0)
    return (
      <EmptyContent
        icon={<NotebookPen />}
        title={isError ? "Articles didn't load" : 'No articles found'}
        description={
          isError
            ? 'Check your connection and try again.'
            : query
              ? `Nothing matches "${query}". Try a shorter or different word.`
              : 'There are no articles yet.'
        }
      />
    );

  return (
    // Earlier results stay on screen, dimmed, while a new search loads
    <div
      aria-busy={isPlaceholderData}
      className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}
    >
      <div className="max-w-3xl divide-y border-y">
        {items.map((article) => (
          <ArticleRow key={article.id} article={article} />
        ))}
      </div>
      <LoadMore
        shown={items.length}
        total={totalFromPages(data)}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => void fetchNextPage()}
        noun="articles"
      />
    </div>
  );
};

export default ArticlesResults;
