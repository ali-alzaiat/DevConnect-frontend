import { PenLine } from 'lucide-react';
import PageHeader from '../general/PageHeader';
import Page from '../general/Page';
import { Button } from '../ui/button';
import ArticlesListContent from './ArticlesList/ArticlesListContent';
import CreateArticleDialog from './ArticleDetails/CreateArticleDialog';
import { useCreateParam } from '@/hooks/useCreateParam';
import ArticleViewTabs from './ArticleViewTabs';
import { useArticleView } from '@/hooks/useArticleView';

const Articles = () => {
  const [createOpen, setCreateOpen] = useCreateParam();
  const [view, setView] = useArticleView();

  return (
    <Page>
      <PageHeader
        title="Articles"
        description="Write-ups, guides and notes from the people you build with."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PenLine /> Write an article
          </Button>
        }
      />
      <ArticleViewTabs value={view} onChange={setView} className="mb-6" />
      <ArticlesListContent view={view} onCreate={() => setCreateOpen(true)} />
      <CreateArticleDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Page>
  );
};

export default Articles;
