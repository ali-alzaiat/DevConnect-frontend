import { CalendarClock, FilePen, NotebookPen, PenLine } from 'lucide-react';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Button } from '@/components/ui/button';
import ArticleRow from '../ArticleRow/ArticleRow';
import { ARTICLE_VIEW_QUERY } from '@/hooks/useArticleView';
import type { ArticleView } from '../types';

type ArticlesListContentProps = {
  onCreate?: () => void;
  /**
   * all (default) includes everyone's public articles; mine keeps yours and
   * shared ones; drafts and scheduled list only your own unpublished ones.
   */
  view?: ArticleView;
};

/** Empty states for the tabs that hold only your unpublished work. */
const UNPUBLISHED_EMPTY = {
  drafts: {
    icon: <FilePen />,
    title: 'No drafts',
    description: 'Save an article as a draft to finish it later. Only you can see drafts.'
  },
  scheduled: {
    icon: <CalendarClock />,
    title: 'Nothing scheduled',
    description: 'Schedule an article and it goes live by itself at the time you pick.'
  }
} as const;

const ArticlesListContent = ({ onCreate, view = 'all' }: ArticlesListContentProps) => {
  const { data: articles, isLoading, isError } = useGetAllArticles(ARTICLE_VIEW_QUERY[view]);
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

  if (articleList.length === 0 && (view === 'drafts' || view === 'scheduled')) {
    return <EmptyContent {...UNPUBLISHED_EMPTY[view]} />;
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
