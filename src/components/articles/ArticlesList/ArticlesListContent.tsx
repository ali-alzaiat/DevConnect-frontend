import { NotebookPen, PenLine } from 'lucide-react';
import { useGetAllArticlesInfinite } from '@/api/generated/articles/articles';
import LoadMore from '@/components/general/LoadMore';
import { LIST_PAGE_SIZE, cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';

import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Button } from '@/components/ui/button';
import ArticleRow from '../ArticleRow/ArticleRow';

type ArticlesListContentProps = {
  onCreate?: () => void;
};

const ArticlesListContent = ({ onCreate }: ArticlesListContentProps) => {
  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useGetAllArticlesInfinite({ limit: LIST_PAGE_SIZE }, { query: cursorPageOptions });
  const items = flattenPages(data);

  if (isLoading) return <CustomSpinner />;

  if (isError) {
    return (
      <EmptyContent
        icon={<NotebookPen />}
        title="Articles didn't load"
        description="Check your connection and reload the page."
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyContent
        icon={<NotebookPen />}
        title="No articles yet"
        description="Write about something you built, fixed or learned."
        action={
          onCreate && (
            <Button onClick={onCreate}>
              <PenLine /> Write an article
            </Button>
          )
        }
      />
    );
  }

  return (
    <>
      <div className="max-w-3xl divide-y border-t">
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
    </>
  );
};

export default ArticlesListContent;
