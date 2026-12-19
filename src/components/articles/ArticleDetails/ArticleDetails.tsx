import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { useGetArticleById } from '@/api/generated/articles/articles';
import { useSummarizeArticle } from '@/api/generated/ai/ai';
import { useAiEnabled } from '@/hooks/api/useAiEnabled';
import { canEditItem } from '@/lib/permissions';
import { getErrorMessage, getPersonId, getPersonName, readingMinutes } from '@/lib/utils';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { Button } from '@/components/ui/button';
import EditArticleDialog from './EditArticleDialog';
import DeleteArticleDialog from './DeleteArticleDialog';
import AiPanel from '@/components/ai/AiPanel';
import AiActionButton from '@/components/ai/AiActionButton';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

const ArticleDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: article, isLoading, isError } = useGetArticleById(Number(id));
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const aiEnabled = useAiEnabled();
  const summary = useSummarizeArticle<Error>();
  const [summaryOpen, setSummaryOpen] = useState(false);

  if (isLoading || isError || !article) {
    return (
      <Page width="reading">
        <PageHeader
          crumbs={[{ label: 'Articles', href: '/articles' }, { label: 'Article' }]}
          title="Article"
        />
        {isLoading ? (
          <CustomSpinner />
        ) : (
          <EmptyContent
            icon={<NotebookPen />}
            title="This article didn't load"
            description="It may have been deleted, or the connection dropped. Go back to Articles and try again."
          />
        )}
      </Page>
    );
  }

  const author = getPersonName(article.author);
  const summarize = () => {
    setSummaryOpen(true);
    summary.mutate({ id: article.id });
  };

  return (
    <Page width="reading">
      <PageHeader
        crumbs={[{ label: 'Articles', href: '/articles' }, { label: article.title }]}
        title={article.title}
        description={article.description}
        meta={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-2">
              <InitialsAvatar
                name={author}
                index={getPersonId(article.author)}
                className="size-6"
                textSize="text-[10px]"
                hideTooltip
              />
              <span className="font-medium text-foreground">{author}</span>
            </span>
            <span>{formatDate(article.updatedAt)}</span>
            <span>{readingMinutes(article.content)} min read</span>
          </span>
        }
        actions={
          <>
            {aiEnabled && (
              <AiActionButton label="Summarize" onClick={summarize} disabled={summary.isPending} />
            )}
            {canEditItem(String(article.permission)) && (
              <>
                <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 /> Delete
                </Button>
              </>
            )}
          </>
        }
        className="border-b mb-10"
      />
      {summaryOpen && (
        <AiPanel
          title="AI summary"
          className="mb-10"
          isPending={summary.isPending}
          text={summary.data?.text}
          cached={summary.data?.cached}
          error={summary.isError ? getErrorMessage(summary.error) : undefined}
          onRetry={summarize}
          onClose={() => setSummaryOpen(false)}
        />
      )}
      <div className="prose-dc">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </div>
      <EditArticleDialog open={editOpen} onOpenChange={setEditOpen} article={article} />
      <DeleteArticleDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        articleId={article.id}
        onSuccess={() => navigate('/articles')}
      />
    </Page>
  );
};

export default ArticleDetails;
