import { useState } from 'react';
import { useParams } from 'react-router';
import { Braces, Check, Code2, ImageDown, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useGetSnippetById } from '@/api/generated/snippets/snippets';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import CodeBlock from '@/components/general/CodeBlock';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import SnippetCreateDialog from '@/components/snippets/SnippetCreate/SnippetCreateDialog';
import ShareSnippetImageDialog from '@/components/snippets/ShareSnippetImage/ShareSnippetImageDialog';
import { parseSnippetCode } from '@/lib/snippetCode';
import { snippetEmbedTag } from '@/lib/snippetEmbed';
import { timeAgo } from '@/lib/time-ago';

const SnippetDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { data: snippet, isLoading, isError } = useGetSnippetById(Number(id));
  const [editOpen, setEditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);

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

  const parsed = parseSnippetCode(snippet.code);
  const code = parsed.code;
  const language = snippet.language ?? parsed.language;
  const lineCount = code ? code.split('\n').length : 0;
  const canEdit = ['OWNER', 'ADMIN', 'EDIT'].includes(snippet.permission ?? '');

  const copyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(snippetEmbedTag(snippet.id));
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 1600);
    } catch {
      toast.error(`Couldn't copy. The embed tag is ${snippetEmbedTag(snippet.id)}`);
    }
  };

  return (
    <Page>
      <PageHeader
        crumbs={[{ label: 'Snippets', href: '/snippets' }, { label: snippet.name }]}
        title={snippet.name}
        description={snippet.description}
        actions={
          <>
            <Button
              variant="ghost"
              onClick={copyEmbed}
              title="Copy the tag that embeds this snippet in an article"
            >
              {embedCopied ? <Check /> : <Code2 />}
              {embedCopied ? 'Copied' : 'Copy embed'}
            </Button>
            <Button variant="outline" onClick={() => setShareOpen(true)}>
              <ImageDown /> Share as image
            </Button>
            {canEdit && (
              <Button variant="outline" onClick={() => setEditOpen(true)}>
                <Pencil /> Edit
              </Button>
            )}
          </>
        }
        meta={
          <span className="flex flex-wrap items-center gap-1.5">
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
      <ShareSnippetImageDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={snippet.name}
        code={code}
        language={language}
      />
      {canEdit && (
        <SnippetCreateDialog open={editOpen} onOpenChange={setEditOpen} snippet={snippet} />
      )}
    </Page>
  );
};

export default SnippetDetails;
