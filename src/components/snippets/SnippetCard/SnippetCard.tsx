import { Link } from 'react-router';
import { GitFork } from 'lucide-react';
import type { SnippetResponseDTO } from '@/api/model';
import CodeBlock from '@/components/general/CodeBlock';
import { Badge } from '@/components/ui/badge';
import { parseSnippetCode } from '@/lib/snippetCode';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';

type SnippetCardProps = {
  snippet: SnippetResponseDTO;
  /** How many lines of code to preview. */
  previewLines?: number;
  className?: string;
};

/** A snippet shown by its code first, then its name, tags and age. */
const SnippetCard = ({ snippet, previewLines = 6, className }: SnippetCardProps) => {
  const { code, language } = parseSnippetCode(snippet.code);

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-foreground/25 focus-within:ring-[3px] focus-within:ring-ring/50',
        className
      )}
    >
      <CodeBlock
        code={code || '// empty'}
        maxLines={previewLines}
        showCopy={false}
        showLineNumbers={false}
        reserveLines={previewLines}
        className="rounded-none border-0 border-b [&_p]:hidden [&_pre]:overflow-hidden [&_pre]:[mask-image:linear-gradient(to_right,black_80%,transparent)]"
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="truncate font-semibold tracking-[-0.01em]">
          <Link
            to={`/snippets/${snippet.id}`}
            className="outline-none after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4"
          >
            {snippet.name}
          </Link>
        </h3>
        {snippet.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{snippet.description}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
          {language && (
            <Badge variant="outline" className="font-mono text-[11px] text-snippet">
              {language}
            </Badge>
          )}
          {snippet.tags?.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
          <VisibilityBadge visibility={snippet.visibility} />
          {snippet.forkCount > 0 && (
            <span
              className="inline-flex items-center gap-1 tabular-nums"
              title={`${snippet.forkCount} ${snippet.forkCount === 1 ? 'fork' : 'forks'}`}
            >
              <GitFork className="size-3.5" aria-hidden />
              {snippet.forkCount}
              <span className="sr-only">{snippet.forkCount === 1 ? 'fork' : 'forks'}</span>
            </span>
          )}
          <span className="ml-auto">{timeAgo(snippet.updatedAt)}</span>
        </div>
      </div>
    </article>
  );
};

export default SnippetCard;
