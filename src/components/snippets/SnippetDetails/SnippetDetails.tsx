import { useState } from 'react';
import { useParams } from 'react-router';
import { Braces } from 'lucide-react';
import { useGetSnippetById } from '@/api/generated/snippets/snippets';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import CodeBlock from '@/components/general/CodeBlock';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Badge } from '@/components/ui/badge';
import { parseSnippetCode } from '@/lib/snippetCode';
import { timeAgo } from '@/lib/time-ago';
import { getErrorMessage } from '@/lib/utils';
import { useExplainSnippet } from '@/api/generated/ai/ai';
import { useAiEnabled } from '@/hooks/api/useAiEnabled';
import AiPanel from '@/components/ai/AiPanel';
import AiActionButton from '@/components/ai/AiActionButton';

const SnippetDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { data: snippet, isLoading, isError } = useGetSnippetById(Number(id));
  const aiEnabled = useAiEnabled();
  const explanation = useExplainSnippet<Error>();
  const [explanationOpen, setExplanationOpen] = useState(false);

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
  const explain = () => {
    setExplanationOpen(true);
    explanation.mutate({ id: snippet.id });
  };

  return (
    <Page>
      <PageHeader
        crumbs={[{ label: 'Snippets', href: '/snippets' }, { label: snippet.name }]}
        title={snippet.name}
        description={snippet.description}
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
        actions={
          aiEnabled && (
            <AiActionButton label="Explain" onClick={explain} disabled={explanation.isPending} />
          )
        }
      />
      <CodeBlock code={code} language={language} title={snippet.name} />
      {explanationOpen && (
        <AiPanel
          title="AI explanation"
          className="mt-6"
          isPending={explanation.isPending}
          text={explanation.data?.text}
          cached={explanation.data?.cached}
          error={explanation.isError ? getErrorMessage(explanation.error) : undefined}
          onRetry={explain}
          onClose={() => setExplanationOpen(false)}
        />
      )}
    </Page>
  );
};

export default SnippetDetails;
