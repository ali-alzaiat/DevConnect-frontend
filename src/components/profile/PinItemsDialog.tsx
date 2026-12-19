import { useState } from 'react';
import { Check } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { useGetAllProjects } from '@/api/generated/projects/projects';
import { useGetAllSnippets } from '@/api/generated/snippets/snippets';
import { getGetProfileQueryKey, useSetMyPins } from '@/api/generated/profiles/profiles';
import { ListScope, type PinKind, type PinnedItemDto, type Visibility } from '@/api/model';
import KindIcon, { type ContentKind } from '@/components/general/KindIcon';
import VisibilityBadge from '@/components/general/Visibility/VisibilityBadge';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const MAX_PINS = 6;
const PICK_LIMIT = 30;

type Choice = { kind: PinKind; id: number; title: string; visibility?: Visibility };

const KIND: Record<PinKind, ContentKind> = {
  ARTICLE: 'article',
  SNIPPET: 'snippet',
  PROJECT: 'project'
};

const keyOf = (item: { kind: PinKind; id: number }) => `${item.kind}:${item.id}`;

type PinItemsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number;
  pins: PinnedItemDto[];
};

/** Pick up to six of your own items; the order you pick them in is the order shown */
const PinItemsDialog = ({ open, onOpenChange, userId, pins }: PinItemsDialogProps) => {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string[]>(() => pins.map(keyOf));
  const save = useSetMyPins();
  const query = { limit: PICK_LIMIT, scope: ListScope.mine };
  const enabled = { query: { enabled: open } };
  const projects = useGetAllProjects(query, enabled);
  const articles = useGetAllArticles(query, enabled);
  const snippets = useGetAllSnippets(query, enabled);
  const loading = projects.isLoading || articles.isLoading || snippets.isLoading;

  // "Mine" also lists items shared with you; keep the ones you own where the list says so
  const groups: { label: string; items: Choice[] }[] = [
    {
      label: 'Projects',
      items: (projects.data?.data ?? [])
        .filter((p) => !p.owner || p.owner.id === userId)
        .map((p) => ({ kind: 'PROJECT', id: p.id, title: p.title, visibility: p.visibility }))
    },
    {
      label: 'Articles',
      items: (articles.data?.data ?? [])
        .filter((a) => a.author?.id === userId)
        .map((a) => ({ kind: 'ARTICLE', id: a.id, title: a.title, visibility: a.visibility }))
    },
    {
      label: 'Snippets',
      items: (snippets.data?.data ?? []).map((s) => ({
        kind: 'SNIPPET',
        id: s.id,
        title: s.name,
        visibility: s.visibility
      }))
    }
  ];

  const toggle = (key: string) =>
    setSelected((current) =>
      current.includes(key)
        ? current.filter((k) => k !== key)
        : current.length >= MAX_PINS
          ? current
          : [...current, key]
    );

  const onSave = async () => {
    try {
      await save.mutateAsync({
        data: {
          pins: selected.map((key) => {
            const [kind, id] = key.split(':');
            return { kind: kind as PinKind, id: Number(id) };
          })
        }
      });
      await queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey(userId) });
      toast.success('Pins saved');
      onOpenChange(false);
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error) && error.response?.data?.message;
      toast.error(message || "Couldn't save your pins. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Pin items to your profile</DialogTitle>
          <DialogDescription>
            Pick up to {MAX_PINS}. They show in the order you pick them, and only public ones show
            to other people.
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <CustomSpinner />
        ) : (
          <div className="-mx-1 max-h-[55dvh] space-y-5 overflow-y-auto px-1">
            {groups.map((group) =>
              group.items.length === 0 ? null : (
                <section key={group.label}>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">{group.label}</h3>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const key = keyOf(item);
                      const position = selected.indexOf(key);
                      const checked = position >= 0;
                      const full = !checked && selected.length >= MAX_PINS;
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            disabled={full}
                            onClick={() => toggle(key)}
                            className={cn(
                              'flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50',
                              checked ? 'border-primary bg-primary/5' : 'hover:bg-accent'
                            )}
                          >
                            <KindIcon kind={KIND[item.kind]} size="sm" />
                            <span className="min-w-0 flex-1 truncate">{item.title}</span>
                            <VisibilityBadge visibility={item.visibility} />
                            <span
                              aria-hidden="true"
                              className={cn(
                                'flex size-5 items-center justify-center rounded-full border text-xs font-semibold tabular-nums',
                                checked && 'border-primary bg-primary text-primary-foreground'
                              )}
                            >
                              {checked ? position + 1 : null}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )
            )}
            {groups.every((group) => group.items.length === 0) && (
              <p className="text-sm text-muted-foreground">
                You haven't made any projects, articles or snippets yet.
              </p>
            )}
          </div>
        )}
        <DialogFooter className="items-center sm:justify-between">
          <p className="text-sm text-muted-foreground tabular-nums">
            <Check className="mr-1 inline size-4" aria-hidden="true" />
            {selected.length} of {MAX_PINS} picked
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={save.isPending}>
              {save.isPending ? 'Saving...' : 'Save pins'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PinItemsDialog;
