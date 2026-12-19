import { useMemo, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useGetSnippetRevisions } from '@/api/generated/snippets/snippets';
import type { SnippetRevisionDTO } from '@/api/model';
import ConfirmDialog from '@/components/general/ConfirmDialog';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useRestoreSnippetRevision } from '@/hooks/api/useRestoreSnippetRevision';
import { diffLines } from '@/lib/lineDiff';
import { parseSnippetCode } from '@/lib/snippetCode';
import { snippetLanguageLabel, toSnippetLanguage } from '@/lib/snippetLanguages';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import SnippetDiff from './SnippetDiff';

type SnippetHistoryProps = {
  snippetId: number;
  /** Owners, editors and admins can restore a version. */
  canEdit: boolean;
};

type Compare = 'previous' | 'current';

/** A version's code without a markdown fence, and its language. */
const readVersion = (revision: SnippetRevisionDTO) => {
  const parsed = parseSnippetCode(revision.code);
  return {
    code: parsed.code,
    language: toSnippetLanguage(revision.language ?? parsed.language)
  };
};

/** Name, description and language changes, as "before → after" lines. */
const fieldChanges = (before: SnippetRevisionDTO | undefined, after: SnippetRevisionDTO) => {
  if (!before) return [];
  const changes: { label: string; from: string; to: string }[] = [];
  if (before.name !== after.name)
    changes.push({ label: 'Name', from: before.name, to: after.name });
  if ((before.description ?? '') !== (after.description ?? '')) {
    changes.push({
      label: 'Description',
      from: before.description || 'none',
      to: after.description || 'none'
    });
  }
  const fromLanguage = snippetLanguageLabel(readVersion(before).language) ?? 'not set';
  const toLanguage = snippetLanguageLabel(readVersion(after).language) ?? 'not set';
  if (fromLanguage !== toLanguage) {
    changes.push({ label: 'Language', from: fromLanguage, to: toLanguage });
  }
  return changes;
};

/**
 * The History tab of a snippet: every saved version, newest first, with what
 * each save changed and a way to bring an older version back.
 */
const SnippetHistory = ({ snippetId, canEdit }: SnippetHistoryProps) => {
  const { data: revisions, isLoading, isError } = useGetSnippetRevisions(snippetId);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [compare, setCompare] = useState<Compare>('previous');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const restore = useRestoreSnippetRevision();

  const list = useMemo(() => revisions ?? [], [revisions]);
  const current = list[0];
  const index = Math.max(
    0,
    list.findIndex((r) => r.id === selectedId)
  );
  const selected = list[index];
  const isCurrent = index === 0;
  const mode: Compare = isCurrent ? 'previous' : compare;
  const [before, after] = mode === 'previous' ? [list[index + 1], selected] : [selected, current];

  const counts = useMemo(
    () =>
      new Map(
        list.map((r, i) => {
          const prev = list[i + 1];
          const d = diffLines(prev ? readVersion(prev).code : '', readVersion(r).code);
          return [r.id, d] as const;
        })
      ),
    [list]
  );

  if (isLoading) return <CustomSpinner />;
  if (isError || !selected) {
    return (
      <EmptyContent
        icon={<History />}
        title={isError ? "History didn't load" : 'No saved versions yet'}
        description={
          isError
            ? 'The connection may have dropped. Reload the page to try again.'
            : 'Each time this snippet is saved with new code, a version appears here.'
        }
      />
    );
  }

  const afterVersion = readVersion(after);
  const beforeVersion = before ? readVersion(before) : null;
  const changes = fieldChanges(before, after);

  const onRestore = () => {
    restore.mutate(
      { id: snippetId, revisionId: selected.id },
      {
        onSuccess: () => {
          toast.success(`Restored version ${selected.number}`);
          setConfirmOpen(false);
          setSelectedId(null);
          setCompare('previous');
        },
        onError: () => {
          toast.error("Couldn't restore this version. Try again.");
          setConfirmOpen(false);
        }
      }
    );
  };

  return (
    <div className="grid gap-6 md:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Versions">
        <ol className="flex max-h-[28rem] flex-col gap-1 overflow-y-auto md:max-h-none">
          {list.map((revision, i) => {
            const d = counts.get(revision.id);
            const active = i === index;
            return (
              <li key={revision.id}>
                <button
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setSelectedId(revision.id)}
                  className={cn(
                    'flex w-full flex-col gap-0.5 rounded-md border border-transparent px-3 py-2 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring',
                    active && 'border-border bg-card shadow-xs'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-medium">Version {revision.number}</span>
                    {i === 0 && (
                      <Badge variant="secondary" className="font-normal">
                        Current
                      </Badge>
                    )}
                    {d && (d.added > 0 || d.removed > 0) && (
                      <span className="ml-auto font-mono text-xs tabular-nums">
                        <span className="text-done">+{d.added}</span>{' '}
                        <span className="text-priority-high">−{d.removed}</span>
                      </span>
                    )}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {revision.author?.name ?? 'Someone'}, {timeAgo(revision.createdAt)}
                  </span>
                  {revision.restoredFrom && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <RotateCcw className="size-3" /> Restored version {revision.restoredFrom}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <section aria-label={`Version ${selected.number}`} className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-col">
            <h2 className="text-base font-semibold">
              Version {selected.number}
              {isCurrent && <span className="font-normal text-muted-foreground"> (current)</span>}
            </h2>
            <p className="text-sm text-muted-foreground">
              {mode === 'current'
                ? `What changed from version ${selected.number} to the current version ${current.number}`
                : before
                  ? `What this save changed since version ${before.number}`
                  : 'The first saved version'}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {!isCurrent && (
              <div role="group" aria-label="Compare with" className="flex rounded-md border p-0.5">
                {(
                  [
                    ['previous', 'Previous version'],
                    ['current', 'Current version']
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={mode === value ? 'secondary' : 'ghost'}
                    aria-pressed={mode === value}
                    className="h-7"
                    onClick={() => setCompare(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}
            {canEdit && !isCurrent && (
              <Button size="sm" onClick={() => setConfirmOpen(true)}>
                <RotateCcw /> Restore this version
              </Button>
            )}
          </div>
        </div>

        {changes.length > 0 && (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 rounded-lg border px-4 py-3 text-sm">
            {changes.map((change) => (
              <div key={change.label} className="contents">
                <dt className="text-muted-foreground">{change.label}</dt>
                <dd className="min-w-0">
                  <span className="text-priority-high line-through decoration-priority-high/50">
                    {change.from}
                  </span>{' '}
                  <span aria-hidden="true">→</span>
                  <span className="sr-only">changed to</span>{' '}
                  <span className="text-done">{change.to}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}

        {beforeVersion && beforeVersion.code === afterVersion.code ? (
          <p className="rounded-lg border px-4 py-6 text-sm text-muted-foreground">
            The code is the same in both versions.
          </p>
        ) : (
          <SnippetDiff
            before={beforeVersion?.code ?? ''}
            after={afterVersion.code}
            language={afterVersion.language ?? beforeVersion?.language ?? null}
          />
        )}
      </section>

      <ConfirmDialog
        open={confirmOpen}
        variant="default"
        title={`Restore version ${selected.number}?`}
        description={`The snippet's code, name, description and language go back to how they were in version ${selected.number}. This is saved as a new version, so nothing in the history is lost and you can switch back anytime.`}
        confirmText="Restore"
        isPending={restore.isPending}
        onConfirm={onRestore}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default SnippetHistory;
