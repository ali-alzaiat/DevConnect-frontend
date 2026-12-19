import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NotebookPen, Pencil, Trash2 } from 'lucide-react';
import { useGetArticleById } from '@/api/generated/articles/articles';
import { canChangeVisibility, canEditItem } from '@/lib/permissions';
import { useChangeArticleVisibility } from '@/hooks/api/useChangeVisibility';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import VisibilityMenu from '@/components/general/Visibility/VisibilityMenu';
import { getPersonId, getPersonName, readingMinutes } from '@/lib/utils';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { Button } from '@/components/ui/button';
import EditArticleDialog from './EditArticleDialog';
import DeleteArticleDialog from './DeleteArticleDialog';
import CommentsSection from '@/components/comments/CommentsSection/CommentsSection';
import CommentCount from '@/components/comments/CommentCount/CommentCount';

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
              <span className="font-medium text-foreground">{author}</span>
            </span>
            <span>{formatDate(article.updatedAt)}</span>
            <span>{readingMinutes(article.content)} min read</span>
            <a href="#comments-heading" className="hover:text-foreground">
              <CommentCount count={article.commentCount} />
            </a>
            {!isOwner && <VisibilityBadge visibility={article.visibility} showPublic />}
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
      <div className="prose-dc">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </div>
      <CommentsSection
        subject={{ type: 'ARTICLE', id: article.id }}
        count={article.commentCount}
        className="mt-14 max-w-[68ch] border-t pt-8"
      />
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
