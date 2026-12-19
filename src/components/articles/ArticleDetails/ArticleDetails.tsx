import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { useGetArticleById } from '@/api/generated/articles/articles';
import { canChangeVisibility, canEditItem } from '@/lib/permissions';
import { useChangeArticleVisibility } from '@/hooks/api/useChangeVisibility';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import VisibilityMenu from '@/components/general/Visibility/VisibilityMenu';
import { getPersonId, getPersonName } from '@/lib/utils';
import ArticleCover from '@/components/articles/CoverImage/ArticleCover';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { Button } from '@/components/ui/button';
import TagLink from '@/components/general/Follow/TagLink';
import EditArticleDialog from './EditArticleDialog';
import DeleteArticleDialog from './DeleteArticleDialog';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

const ArticleDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: article, isLoading, isError } = useGetArticleById(Number(id));
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const visibility = useChangeArticleVisibility(Number(id));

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
  const isOwner = canChangeVisibility(String(article.permission));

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
              {getPersonId(article.author) ? (
                <Link
                  to={`/users/${getPersonId(article.author)}`}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {author}
                </Link>
              ) : (
                <span className="font-medium text-foreground">{author}</span>
              )}
            </span>
            <span>{formatDate(article.updatedAt)}</span>
            <span>{article.readingTimeMinutes} min read</span>
            {!isOwner && <VisibilityBadge visibility={article.visibility} showPublic />}
            {article.tags.map((tag) => (
              <TagLink key={tag} tag={tag} />
            ))}
          </span>
        }
        actions={
          canEditItem(String(article.permission)) && (
            <>
              {isOwner && (
                <VisibilityMenu
                  value={article.visibility}
                  onChange={visibility.changeVisibility}
                  pending={visibility.isPending}
                />
              )}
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
      {article.coverImageUrl && (
        <ArticleCover url={article.coverImageUrl} priority className="mb-10" />
      )}
      <div className="prose-dc">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </div>
      <EditArticleDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        article={article}
        canChangeVisibility={isOwner}
      />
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
