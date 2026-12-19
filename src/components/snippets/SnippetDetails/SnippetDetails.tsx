import { Link, useParams } from 'react-router';
import { Braces, GitFork } from 'lucide-react';
import { useGetSnippetById } from '@/api/generated/snippets/snippets';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import CodeBlock from '@/components/general/CodeBlock';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Badge } from '@/components/ui/badge';
import { parseSnippetCode } from '@/lib/snippetCode';
import { timeAgo } from '@/lib/time-ago';
import { canChangeVisibility } from '@/lib/permissions';
import { useChangeSnippetVisibility } from '@/hooks/api/useChangeVisibility';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import VisibilityMenu from '@/components/general/Visibility/VisibilityMenu';
import ForkSnippetButton from './ForkSnippetButton';

const SnippetDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { data: snippet, isLoading, isError } = useGetSnippetById(Number(id));
  const visibility = useChangeSnippetVisibility(Number(id));

  if (isLoading || isError || !snippet) {
    return (
      <Page>
        <PageHeader
          crumbs={[{ label: 'Snippets', href: '/snippets' }, { label: 'Snippet' }]}
          title="Snippet"
        />
        {isLoading ? (
          <CustomSpinner />
        ) : (
          <EmptyContent
            icon={<Braces />}
            title="This snippet didn't load"
            description="It may have been deleted, or the connection dropped. Go back to Snippets and try again."
          />
        )}
      </Page>
    );
  }

  const { code, language } = parseSnippetCode(snippet.code);
  const lineCount = code ? code.split('\n').length : 0;
  const isOwner = canChangeVisibility(String(snippet.permission));

  return (
    <Page>
      <PageHeader
        crumbs={[{ label: 'Snippets', href: '/snippets' }, { label: snippet.name }]}
        title={snippet.name}
        description={snippet.description}
        actions={
          <>
            <ForkSnippetButton snippetId={snippet.id} forkCount={snippet.forkCount} />
            {isOwner && (
              <VisibilityMenu
                value={snippet.visibility}
                onChange={visibility.changeVisibility}
                pending={visibility.isPending}
              />
            )}
          </>
        }
        meta={
          <span className="flex flex-wrap items-center gap-1.5">
            {snippet.forkedFrom && (
              <span className="mr-1.5 inline-flex items-center gap-1">
                <GitFork className="size-3.5" aria-hidden />
                Forked from
                <Link
                  to={`/snippets/${snippet.forkedFrom.id}`}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {snippet.forkedFrom.name}
                </Link>
                {snippet.forkedFrom.creatorName && <>by {snippet.forkedFrom.creatorName}</>}
              </span>
            )}
            {!isOwner && <VisibilityBadge visibility={snippet.visibility} showPublic />}
            {snippet.tags?.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                {tag}
              </Badge>
            ))}
            <span className="ml-1.5">
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}, updated {timeAgo(snippet.updatedAt)}
            </span>
          </span>
        }
      />
      <CodeBlock code={code} language={language} title={snippet.name} />
    </Page>
  );
};

export default SnippetDetails;
