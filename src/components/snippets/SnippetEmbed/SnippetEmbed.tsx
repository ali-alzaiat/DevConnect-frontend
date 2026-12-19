import { Link } from 'react-router';
import { Braces, ExternalLink } from 'lucide-react';
import { useGetSnippetById } from '@/api/generated/snippets/snippets';
import CodeBlock from '@/components/general/CodeBlock';
import { Skeleton } from '@/components/ui/skeleton';
import { parseSnippetCode } from '@/lib/snippetCode';
import { cn } from '@/lib/utils';

type SnippetEmbedProps = {
  snippetId: number;
  className?: string;
};

/**
 * A snippet shown inside an article from a `{% snippet 123 %}` tag. It loads
 * through the normal snippet endpoint, so readers only see snippets they are
 * allowed to open; anything else shows a quiet placeholder instead.
 */
const SnippetEmbed = ({ snippetId, className }: SnippetEmbedProps) => {
  const {
    data: snippet,
    isLoading,
    isError
  } = useGetSnippetById(snippetId, {
    query: { retry: false, staleTime: 60_000 }
  });

  if (isLoading) {
    return (
      <div
        className={cn('not-prose-dc overflow-hidden rounded-lg border bg-code-bg', className)}
        aria-busy="true"
        aria-label="Loading snippet"
      >
        <div className="flex h-10 items-center border-b px-3">
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="space-y-2.5 px-4 py-4">
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
    );
  }

  if (isError || !snippet) {
    return (
      <div
        className={cn(
          'not-prose-dc flex items-center gap-3 rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground',
          className
        )}
      >
        <Braces className="size-4 shrink-0" />
        <span>This snippet isn't available. It may be private, or it was deleted.</span>
      </div>
    );
  }

  const parsed = parseSnippetCode(snippet.code);

  return (
    <figure className={cn('not-prose-dc', className)}>
      <CodeBlock
        code={parsed.code}
        language={snippet.language ?? parsed.language}
        title={snippet.name}
      />
      <figcaption className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Braces className="size-3.5 text-snippet" />
        <span className="truncate">{snippet.description || 'Snippet'}</span>
        <Link
          to={`/snippets/${snippet.id}`}
          className="ml-auto inline-flex shrink-0 items-center gap-1 hover:text-foreground"
        >
          Open snippet <ExternalLink className="size-3" />
        </Link>
      </figcaption>
    </figure>
  );
};

export default SnippetEmbed;
