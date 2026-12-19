import { FormEvent, useState } from 'react';
import { TaskStatusEnum } from '@/api/model';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { CATEGORY_OPTIONS, MAX_COLUMN_NAME } from './constants';

export type ColumnValues = { name: string; category: TaskStatusEnum };

type ColumnDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** "Add column" or "Edit column" */
  title: string;
  submitText: string;
  initial?: ColumnValues;
  isPending?: boolean;
  onSubmit: (values: ColumnValues) => void;
};

type ColumnFormProps = Omit<ColumnDialogProps, 'open' | 'initial'> & { initial: ColumnValues };

/** The dialog's form. It mounts each time the dialog opens, so it starts from `initial`. */
const ColumnForm = ({
  onOpenChange,
  title,
  submitText,
  initial,
  isPending = false,
  onSubmit
}: ColumnFormProps) => {
  const [name, setName] = useState(initial.name);
  const [category, setCategory] = useState<TaskStatusEnum>(initial.category);

  const trimmed = name.trim();
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (trimmed) onSubmit({ name: trimmed, category });
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          Columns are the steps of your workflow, from left to right.
        </DialogDescription>
      </DialogHeader>
      <FieldGroup className="my-6">
        <Field>
          <FieldLabel htmlFor="column-name">Name</FieldLabel>
          <Input
            id="column-name"
            value={name}
            maxLength={MAX_COLUMN_NAME}
            placeholder="Review"
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="column-category">Counts as</FieldLabel>
          <Select value={category} onValueChange={(v) => setCategory(v as TaskStatusEnum)}>
            <SelectTrigger id="column-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <span aria-hidden="true" className={cn('size-2 rounded-full', option.tone)} />
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>
            Tasks in this column count as this status in the project progress, and tasks in a
            &ldquo;Done&rdquo; column are never shown as overdue.
          </FieldDescription>
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={!trimmed || isPending}>
          {submitText}
        </Button>
      </DialogFooter>
    </form>
  );
};

/** Name a board column and pick the status its tasks count as. */
const ColumnDialog = ({
  open,
  initial = { name: '', category: TaskStatusEnum.TO_DO },
  ...props
}: ColumnDialogProps) => (
  <Dialog open={open} onOpenChange={props.onOpenChange}>
    <DialogContent className="sm:max-w-md">
      <ColumnForm initial={initial} {...props} />
    </DialogContent>
  </Dialog>
);

export default ColumnDialog;
