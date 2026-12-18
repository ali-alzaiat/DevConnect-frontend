import { NotebookPen, PenLine } from 'lucide-react';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Button } from '@/components/ui/button';
import ArticleRow from '../ArticleRow/ArticleRow';
import { ListScope } from '@/api/model';

type ArticlesListContentProps = {
  onCreate?: () => void;
  /** all (default) includes everyone's public articles; mine keeps yours and shared ones. */
  scope?: ListScope;
};

const ArticlesListContent = ({ onCreate, scope = ListScope.all }: ArticlesListContentProps) => {
  const {
    data: articles,
    isLoading,
    isError
  } = useGetAllArticles(scope === ListScope.mine ? { scope } : undefined);
  const articleList = articles?.data ?? [];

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

  if (articleList.length === 0) {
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
    <div className="max-w-3xl divide-y border-t">
      {articleList.map((article) => (
        <ArticleRow key={article.id} article={article} />
      ))}
    </div>
  );
};

export default ArticlesListContent;
