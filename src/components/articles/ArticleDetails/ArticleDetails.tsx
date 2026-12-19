import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronDown, NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { useGetArticleById } from '@/api/generated/articles/articles';
import { canEditItem } from '@/lib/permissions';
import { cn, getPersonId, getPersonName, readingMinutes } from '@/lib/utils';
import { MIN_TOC_HEADINGS } from '@/lib/articleToc';
import { useArticleToc } from '@/hooks/useArticleToc';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { Button } from '@/components/ui/button';
import EditArticleDialog from './EditArticleDialog';
import DeleteArticleDialog from './DeleteArticleDialog';
import TableOfContents from './TableOfContents';
import SeriesNav from './SeriesNav';
import SeriesPager from './SeriesPager';
import ManageSeriesDialog from './ManageSeriesDialog';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

const ArticleDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: article, isLoading, isError } = useGetArticleById(Number(id));
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [manageSeriesOpen, setManageSeriesOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const toc = useArticleToc(bodyRef, article?.content);
  const showToc = toc.length >= MIN_TOC_HEADINGS;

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
  const series = article.series;
  // Only the series author (who also wrote this part) or an admin can change it
  const canManageSeries = article.permission === 'OWNER' || article.permission === 'ADMIN';

  return (
    <Page width={showToc ? 'default' : 'reading'}>
      <div
        className={cn(
          showToc &&
            'mx-auto max-w-3xl xl:grid xl:max-w-none xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-14'
        )}
      >
        <article className="min-w-0">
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
              canEditItem(String(article.permission)) && (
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
              )
            }
            className="border-b mb-10"
          />
          {series && (
            <SeriesNav
              series={series}
              currentId={article.id}
              onManage={canManageSeries ? () => setManageSeriesOpen(true) : undefined}
            />
          )}
          {showToc && (
            <details className="group mb-8 rounded-lg border px-4 py-3 xl:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                On this page
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
              </summary>
              <TableOfContents entries={toc} className="mt-3 [&>p]:hidden" />
            </details>
          )}
          <div ref={bodyRef} className="prose-dc">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
          </div>
          {series && <SeriesPager series={series} />}
        </article>
        {showToc && (
          <aside className="hidden xl:block">
            <TableOfContents
              entries={toc}
              className="sticky top-8 max-h-[calc(100svh-8rem)] overflow-y-auto"
            />
          </aside>
        )}
      </div>
      <EditArticleDialog
        key={article.seriesId ?? 'none'}
        open={editOpen}
        onOpenChange={setEditOpen}
        article={article}
      />
      {series && canManageSeries && (
        <ManageSeriesDialog
          key={`${series.id}-${manageSeriesOpen}`}
          open={manageSeriesOpen}
          onOpenChange={setManageSeriesOpen}
          series={series}
        />
      )}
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
