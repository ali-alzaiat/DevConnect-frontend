import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { Braces, Code2, History, Pencil } from 'lucide-react';
import { useGetSnippetById } from '@/api/generated/snippets/snippets';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import CodeBlock from '@/components/general/CodeBlock';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SnippetCreateDialog from '@/components/snippets/SnippetCreate/SnippetCreateDialog';
import SnippetHistory from '@/components/snippets/SnippetHistory/SnippetHistory';
import { parseSnippetCode } from '@/lib/snippetCode';
import { timeAgo } from '@/lib/time-ago';

const SnippetDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { data: snippet, isLoading, isError } = useGetSnippetById(Number(id));
  const [editOpen, setEditOpen] = useState(false);
  // ?tab=history opens the History tab, so the link can be shared
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'history' ? 'history' : 'code';
  const onTabChange = (next: string) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (next === 'history') params.set('tab', 'history');
        else params.delete('tab');
        return params;
      },
      { replace: true }
    );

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

  return (
    <Page>
      <PageHeader
        crumbs={[{ label: 'Snippets', href: '/snippets' }, { label: snippet.name }]}
        title={snippet.name}
        description={snippet.description}
        actions={
          canEdit && (
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil /> Edit
            </Button>
          )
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
      <Tabs value={tab} onValueChange={onTabChange} className="gap-4">
        <TabsList variant="line">
          <TabsTrigger value="code">
            <Code2 /> Code
          </TabsTrigger>
          <TabsTrigger value="history">
            <History /> History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="code">
          <CodeBlock code={code} language={language} title={snippet.name} />
        </TabsContent>
        <TabsContent value="history">
          <SnippetHistory snippetId={snippet.id} canEdit={canEdit} />
        </TabsContent>
      </Tabs>
      {canEdit && (
        <SnippetCreateDialog open={editOpen} onOpenChange={setEditOpen} snippet={snippet} />
      )}
    </Page>
  );
};

export default SnippetDetails;
