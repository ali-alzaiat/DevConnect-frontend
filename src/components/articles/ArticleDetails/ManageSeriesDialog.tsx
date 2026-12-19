import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ArticleSeriesNavDto } from '@/api/model';
import {
  getGetMySeriesQueryKey,
  useDeleteSeries,
  useReorderSeries,
  useUpdateSeries
} from '@/api/generated/series/series';
import { getGetArticleByIdQueryKey } from '@/api/generated/articles/articles';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import ConfirmDialog from '@/components/general/ConfirmDialog';

type ManageSeriesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  series: ArticleSeriesNavDto;
};

const sameOrder = (a: number[], b: number[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

/** Rename a series, change the order of its parts, or delete it. */
const ManageSeriesDialog = ({ open, onOpenChange, series }: ManageSeriesDialogProps) => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(series.title);
  const [description, setDescription] = useState(series.description ?? '');
  const [parts, setParts] = useState(series.articles);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { mutateAsync: updateSeries, isPending: saving } = useUpdateSeries();
  const { mutateAsync: reorderSeries, isPending: reordering } = useReorderSeries();
  const { mutateAsync: deleteSeries, isPending: deleting } = useDeleteSeries();

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getGetMySeriesQueryKey() }),
      // Every part shows the series box, so refresh all open articles
      ...series.articles.map((part) =>
        queryClient.invalidateQueries({ queryKey: getGetArticleByIdQueryKey(part.id) })
      )
    ]);

  const move = (index: number, by: -1 | 1) =>
    setParts((current) => {
      const next = [...current];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });

  const onSave = async () => {
    try {
      const trimmed = title.trim();
      if (trimmed !== series.title || description.trim() !== (series.description ?? '')) {
        await updateSeries({
          id: series.id,
          data: { title: trimmed, description: description.trim() || undefined }
        });
      }
      const order = parts.map((p) => p.id);
      if (
        !sameOrder(
          order,
          series.articles.map((p) => p.id)
        )
      ) {
        await reorderSeries({ id: series.id, data: { articleIds: order } });
      }
      await refresh();
      toast.success('Series saved');
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save the series. Try again.");
    }
  };

  const onDelete = async () => {
    try {
      await deleteSeries({ id: series.id });
      await refresh();
      toast.success('Series deleted. Its articles are still here.');
      setConfirmDelete(false);
      onOpenChange(false);
    } catch {
      toast.error("Couldn't delete the series. Try again.");
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage series</DialogTitle>
            <DialogDescription>Readers see the parts in this order.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="series-title">Name</Label>
              <Input
                id="series-title"
                value={title}
                maxLength={120}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="series-description">
                Description <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="series-description"
                value={description}
                maxLength={500}
                rows={2}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Parts</Label>
              <ol className="divide-y rounded-md border">
                {parts.map((part, index) => (
                  <li key={part.id} className="flex items-center gap-2 px-3 py-1.5 text-sm">
                    <span className="w-5 text-right tabular-nums text-muted-foreground">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{part.title}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      aria-label={`Move "${part.title}" up`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      aria-label={`Move "${part.title}" down`}
                      disabled={index === parts.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown />
                    </Button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 /> Delete series
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={onSave} disabled={!title.trim() || saving || reordering}>
                {saving || reordering ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this series?"
        description="The articles stay and keep their content. They just stop being grouped as a series."
        confirmText="Delete series"
        isPending={deleting}
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
};

export default ManageSeriesDialog;
