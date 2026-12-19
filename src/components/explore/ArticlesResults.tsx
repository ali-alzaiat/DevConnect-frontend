import { useState } from 'react';
import { NotebookPen } from 'lucide-react';
import ArticleRow from '@/components/articles/ArticleRow/ArticleRow';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { Pagination } from './Pagination';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const ArticlesResults = ({ query }: ResultsProps) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetAllArticles({
    page,
    limit: PAGE_SIZE,
    q: query || undefined
  });

  if (isLoading) return <CustomSpinner />;
  const items = data?.data ?? [];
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
    <>
      <div className="max-w-3xl divide-y border-y">
        {items.map((article) => (
          <ArticleRow key={article.id} article={article} />
        ))}
      </div>
      <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
};

export default ArticlesResults;
