import { Fragment, useMemo, useState } from 'react';
import type { ThemedToken } from 'shiki';
import type { SnippetLanguage } from '@/api/model';
import { useHighlightedCode } from '@/hooks/useHighlightedCode';
import { diffLines, type DiffLine } from '@/lib/lineDiff';
import { cn } from '@/lib/utils';

type SnippetDiffProps = {
  /** The older code. Leave empty for a first version, so every line shows as added. */
  before: string;
  after: string;
  language: SnippetLanguage | null;
  className?: string;
};

/** Unchanged lines kept around each change; longer unchanged runs fold away. */
const CONTEXT = 3;

type Row = { kind: 'line'; line: DiffLine } | { kind: 'fold'; id: number; lines: DiffLine[] };

const toRows = (lines: DiffLine[], open: Set<number>): Row[] => {
  const changed = lines.map((l) => l.type !== 'same');
  const near = (i: number) => {
    for (let k = Math.max(0, i - CONTEXT); k <= Math.min(lines.length - 1, i + CONTEXT); k++) {
      if (changed[k]) return true;
    }
    return false;
  };
  const rows: Row[] = [];
  let run: DiffLine[] = [];
  let runStart = 0;
  const flush = () => {
    // Folding fewer than 4 lines saves no space, so show them instead.
    if (run.length >= 4 && !open.has(runStart)) {
      rows.push({ kind: 'fold', id: runStart, lines: run });
    } else {
      run.forEach((line) => rows.push({ kind: 'line', line }));
    }
    run = [];
  };
  lines.forEach((line, i) => {
    if (line.type === 'same' && !near(i)) {
      if (run.length === 0) runStart = i;
      run.push(line);
      return;
    }
    flush();
    rows.push({ kind: 'line', line });
  });
  flush();
  return rows;
};

const Tokens = ({ tokens, text }: { tokens: ThemedToken[] | undefined; text: string }) =>
  tokens?.length ? (
    <>
      {tokens.map((token, i) => (
        <span key={i} style={{ color: token.color }}>
          {token.content}
        </span>
      ))}
    </>
  ) : (
    <>{text || ' '}</>
  );

/**
 * What changed between two versions of a snippet, one line per row: removed
 * lines in red with a minus, added lines in green with a plus, both colored
 * for the language. Long unchanged stretches fold into a row you can open.
 */
const SnippetDiff = ({ before, after, language, className }: SnippetDiffProps) => {
  const diff = useMemo(() => diffLines(before, after), [before, after]);
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const oldTokens = useHighlightedCode(before, language);
  const newTokens = useHighlightedCode(after, language);
  const rows = useMemo(() => toRows(diff.lines, open), [diff.lines, open]);

  const renderLine = (line: DiffLine, key: number | string) => {
    const tokens =
      line.type === 'removed' ? oldTokens?.[line.oldLine - 1] : newTokens?.[line.newLine - 1];
    return (
      <span
        key={key}
        data-diff={line.type}
        className={cn(
          'flex',
          line.type === 'added' && 'bg-done/12',
          line.type === 'removed' && 'bg-priority-high/12'
        )}
      >
        <span
          aria-hidden="true"
          className="sticky left-0 flex w-20 shrink-0 select-none bg-code-bg text-right text-muted-foreground/60 tabular-nums"
        >
          <span
            className={cn(
              'w-9 pr-2',
              line.type === 'removed' && 'bg-priority-high/12 text-priority-high'
            )}
          >
            {line.type !== 'added' ? line.oldLine : ''}
          </span>
          <span className={cn('w-9 pr-2', line.type === 'added' && 'bg-done/12 text-done')}>
            {line.type !== 'removed' ? line.newLine : ''}
          </span>
        </span>
        <span
          className={cn(
            'w-6 shrink-0 select-none text-center',
            line.type === 'added' && 'text-done',
            line.type === 'removed' && 'text-priority-high'
          )}
        >
          <span className="sr-only">
            {line.type === 'added' ? 'Added: ' : line.type === 'removed' ? 'Removed: ' : ''}
          </span>
          <span aria-hidden="true">
            {line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ''}
          </span>
        </span>
        <span className="pr-6">
          <Tokens tokens={tokens} text={line.text} />
        </span>
      </span>
    );
  };

  if (diff.lines.length === 0) {
    return (
      <p className={cn('rounded-lg border px-4 py-6 text-sm text-muted-foreground', className)}>
        No code in either version.
      </p>
    );
  }

  return (
    <div
      className={cn('overflow-hidden rounded-lg border bg-code-bg text-code-foreground', className)}
    >
      <pre className="overflow-x-auto py-2 text-[13px] leading-6">
        <code className="grid min-w-max">
          {rows.map((row, i) =>
            row.kind === 'line' ? (
              renderLine(row.line, i)
            ) : (
              <Fragment key={`fold-${row.id}`}>
                <button
                  type="button"
                  onClick={() => setOpen((prev) => new Set(prev).add(row.id))}
                  className="sticky left-0 my-1 w-fit px-4 py-0.5 text-left font-sans text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Show {row.lines.length} unchanged lines
                </button>
              </Fragment>
            )
          )}
        </code>
      </pre>
    </div>
  );
};

export default SnippetDiff;
