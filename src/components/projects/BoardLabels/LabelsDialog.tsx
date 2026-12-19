import { FormEvent, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Label, LabelColor } from '@/api/model';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCreateLabel, useDeleteLabel, useUpdateLabel } from '@/hooks/api/useBoardMutations';
import LabelChip from '../LabelChip/LabelChip';
import ColorPicker from './ColorPicker';

const MAX_LABEL_NAME = 40;

type LabelsDialogProps = {
  projectId: number;
  labels: Label[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** One saved label: rename on Enter or when leaving the field, recolor on click. */
const LabelRow = ({ projectId, label }: { projectId: number; label: Label }) => {
  const [name, setName] = useState(label.name);
  const { mutate: updateLabel } = useUpdateLabel();
  const { mutate: deleteLabel, isPending: isDeleting } = useDeleteLabel();

  const saveName = () => {
    const trimmed = name.trim();
    if (!trimmed) return setName(label.name);
    if (trimmed !== label.name) {
      updateLabel(
        { projectId, labelId: label.id, data: { name: trimmed } },
        { onError: () => setName(label.name) }
      );
    }
  };

  return (
    <li className="flex flex-col gap-2 border-b py-3 last:border-b-0">
      <div className="flex items-center gap-2">
        <Input
          value={name}
          maxLength={MAX_LABEL_NAME}
          aria-label={`Name of label ${label.name}`}
          className="h-8"
          onChange={(e) => setName(e.target.value)}
          onBlur={saveName}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
          aria-label={`Delete label ${label.name}`}
          disabled={isDeleting}
          onClick={() => deleteLabel({ projectId, labelId: label.id })}
        >
          <Trash2 />
        </Button>
      </div>
      <ColorPicker
        value={label.color}
        label={`Color for ${label.name}`}
        onChange={(color) =>
          color !== label.color && updateLabel({ projectId, labelId: label.id, data: { color } })
        }
      />
    </li>
  );
};

/** Add, rename, recolor and delete a project's labels. */
const LabelsDialog = ({ projectId, labels, open, onOpenChange }: LabelsDialogProps) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState<LabelColor>(LabelColor.blue);
  const { mutate: createLabel, isPending } = useCreateLabel();

  const trimmed = name.trim();
  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    createLabel({ projectId, data: { name: trimmed, color } }, { onSuccess: () => setName('') });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Labels</DialogTitle>
          <DialogDescription>
            Tag tasks by area or kind of work, then filter the board by them. Deleting a label takes
            it off every task.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAdd} className="flex flex-col gap-3 rounded-lg bg-muted/60 p-3">
          <div className="flex items-center gap-2">
            <Input
              value={name}
              maxLength={MAX_LABEL_NAME}
              placeholder="New label, e.g. frontend"
              aria-label="New label name"
              className="h-8 bg-background"
              onChange={(e) => setName(e.target.value)}
            />
            <Button type="submit" size="sm" disabled={!trimmed || isPending}>
              Add
            </Button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <ColorPicker value={color} onChange={setColor} label="Color for the new label" />
            {trimmed && <LabelChip name={trimmed} color={color} />}
          </div>
        </form>

        {labels.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No labels yet.</p>
        ) : (
          <ul>
            {labels.map((label) => (
              <LabelRow key={`${label.id}-${label.name}`} projectId={projectId} label={label} />
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LabelsDialog;
