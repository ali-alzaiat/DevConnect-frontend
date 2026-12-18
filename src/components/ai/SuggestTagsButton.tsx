import { Plus } from 'lucide-react';
import { useSuggestTags } from '@/api/generated/ai/ai';
import type { SuggestTagsDtoKind } from '@/api/model';
import { Badge } from '@/components/ui/badge';
import { getErrorMessage } from '@/lib/utils';
import AiActionButton from './AiActionButton';

type SuggestTagsButtonProps = {
  kind: SuggestTagsDtoKind;
  title?: string;
  content: string;
  /** Tags already chosen; suggestions that match are hidden. */
  currentTags: string[];
  onAdd: (tag: string) => void;
};

/** "Suggest tags" for an editor: shows AI tags as chips the user can add. */
const SuggestTagsButton = ({
  kind,
  title,
  content,
  currentTags,
  onAdd
}: SuggestTagsButtonProps) => {
  const suggestions = useSuggestTags<Error>();
  const chosen = new Set(currentTags.map((tag) => tag.toLowerCase()));
  const open = (suggestions.data?.tags ?? []).filter((tag) => !chosen.has(tag));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <AiActionButton
        type="button"
        variant="ghost"
        size="xs"
        label={suggestions.isPending ? 'Suggesting…' : 'Suggest tags'}
        disabled={suggestions.isPending || content.trim() === ''}
        onClick={() => suggestions.mutate({ data: { kind, title, content } })}
      />
      {open.map((tag) => (
        <Badge key={tag} variant="outline" asChild>
          <button
            type="button"
            className="cursor-pointer gap-1 hover:bg-accent"
            onClick={() => onAdd(tag)}
            aria-label={`Add tag ${tag}`}
          >
            <Plus className="size-3" aria-hidden="true" />
            {tag}
          </button>
        </Badge>
      ))}
      {suggestions.isError && (
        <span className="text-xs text-destructive">{getErrorMessage(suggestions.error)}</span>
      )}
    </div>
  );
};

export default SuggestTagsButton;
