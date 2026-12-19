import { NotebookPen } from 'lucide-react';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import ArticleRow from '../ArticleRow/ArticleRow';

const ArticlesListContent = () => {
  const { data: articles, isLoading, isError } = useGetAllArticles();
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
