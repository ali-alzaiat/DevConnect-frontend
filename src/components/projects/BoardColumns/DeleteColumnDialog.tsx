import { useState } from 'react';
import { BoardColumn } from '@/api/model';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

type DeleteColumnDialogProps = {
  open: boolean;
  column: BoardColumn;
  /** The board's other columns, any of which can take the tasks */
  otherColumns: BoardColumn[];
  taskCount: number;
  isPending?: boolean;
  onConfirm: (moveTasksTo?: number) => void;
  onCancel: () => void;
};

/**
 * Confirms deleting a column. A column with tasks asks where they should go,
 * so deleting a column never deletes tasks.
 */
const DeleteColumnDialog = ({
  open,
  column,
  otherColumns,
  taskCount,
  isPending = false,
  onConfirm,
  onCancel
}: DeleteColumnDialogProps) => {
  // Mounted fresh for each delete, so this starts at the first other column
  const [target, setTarget] = useState(otherColumns[0] ? String(otherColumns[0].id) : '');

  const tasks = taskCount === 1 ? '1 task' : `${taskCount} tasks`;

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the “{column.name}” column?</AlertDialogTitle>
          <AlertDialogDescription>
            {taskCount > 0
              ? `Its ${tasks} will move to the end of the column you pick. No tasks are deleted.`
              : 'The column is empty, so no tasks are affected.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {taskCount > 0 && (
          <Field>
            <FieldLabel htmlFor="move-tasks-to">Move its tasks to</FieldLabel>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger id="move-tasks-to" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {otherColumns.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
        <AlertDialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={isPending || (taskCount > 0 && !target)}
            onClick={() => onConfirm(taskCount > 0 ? Number(target) : undefined)}
          >
            Delete column
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteColumnDialog;
