import { PenLine } from 'lucide-react';
import PageHeader from '../general/PageHeader';
import Page from '../general/Page';
import { Button } from '../ui/button';
import ArticlesListContent from './ArticlesList/ArticlesListContent';
import CreateArticleDialog from './ArticleDetails/CreateArticleDialog';
import { useCreateParam } from '@/hooks/useCreateParam';

const Articles = () => {
  const [createOpen, setCreateOpen] = useCreateParam();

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
      <ArticlesListContent onCreate={() => setCreateOpen(true)} />
      <CreateArticleDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Page>
  );
};

export default Articles;
