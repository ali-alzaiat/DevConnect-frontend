import { useState } from 'react';
import { TaskFormData } from './types';
import { getTaskFormErrors } from '@/lib/taskUtils';
import { Controller, useForm } from 'react-hook-form';
import { TaskPriority } from '../TaskPriorityTag/constants';
import { TaskType } from '../TaskTypeTag/constants';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FieldGroup, Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton
} from '@/components/ui/input-group';
import { PopoverTrigger, PopoverContent, Popover } from '@/components/ui/popover';
import {
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Select
} from '@/components/ui/select';
import { Plus, CalendarIcon, CircleAlert } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { ProjectMemberDto } from '@/api/model';
import { Calendar } from '@/components/ui/calendar';

type NewTaskButtonProps = {
  statusKey: string;
  /** Saves the task. Rejects with the API error when saving fails. */
  onAddTask: (data: TaskFormData, status: string) => Promise<void>;
  /** People the task can be assigned to: the project's owner and everyone it is shared with. */
  members?: ProjectMemberDto[];
};

/** Select items can't have an empty value, so "Unassigned" uses this one. */
const UNASSIGNED_VALUE = 'unassigned';

const typeLabels: Record<TaskType, string> = {
  [TaskType.FEATURE]: 'Feature',
  [TaskType.BUG]: 'Bug',
  [TaskType.CHORE]: 'Chore',
  [TaskType.DOCS]: 'Docs'
};

export const NewTaskButton = ({ statusKey, onAddTask, members = [] }: NewTaskButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<TaskFormData>({
    defaultValues: {
      title: '',
      priority: TaskPriority.MEDIUM,
      type: TaskType.FEATURE,
      assigneeId: null,
      dueDate: new Date()
    }
  });

  const onSubmit = async (data: TaskFormData) => {
    try {
      await onAddTask({ ...data, title: data.title.trim() }, statusKey);
      form.reset();
      setIsOpen(false); // Close dialog on success
    } catch (error) {
      // Keep the dialog open and show what the API said under each field
      for (const { field, message } of getTaskFormErrors(error)) {
        form.setError(field, { type: 'server', message });
      }
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (form.formState.isSubmitting) return;
    if (!open) form.reset();
    setIsOpen(open);
  };

  const rootError = form.formState.errors.root;
  const isSaving = form.formState.isSubmitting;

  return (
    <div className="mt-1">
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground hover:bg-background"
          >
            <Plus />
            Add task
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New task</DialogTitle>
            <DialogDescription>It goes at the bottom of this column.</DialogDescription>
          </DialogHeader>

          <form id={`form-add-task-${statusKey}`} onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              {/* Title Field */}
              <Controller
                name="title"
                control={form.control}
                rules={{
                  validate: (value) => value.trim().length > 0 || 'Task title is required',
                  maxLength: { value: 191, message: 'Task title must be 191 characters or fewer' }
                }}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Title</FieldLabel>
                    <Input {...field} placeholder="What needs doing?" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              {/* Priority Field */}
              <Controller
                name="priority"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel>Priority</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Priority" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {Object.keys(TaskPriority).map((priority) => (
                          <SelectItem
                            key={priority}
                            value={TaskPriority[priority as keyof typeof TaskPriority]}
                          >
                            {priority.charAt(0) + priority.slice(1).toLowerCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              {/* Type Field */}
              <Controller
                name="type"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel>Type</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Type" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {Object.values(TaskType).map((type) => (
                          <SelectItem key={type} value={type}>
                            {typeLabels[type]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              {/* Assignee Field */}
              <Controller
                name="assigneeId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Assignee</FieldLabel>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(value === UNASSIGNED_VALUE ? null : Number(value))
                      }
                      value={field.value === null ? UNASSIGNED_VALUE : String(field.value)}
                    >
                      <SelectTrigger className="w-full" aria-label="Assignee">
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        <SelectItem value={UNASSIGNED_VALUE}>Unassigned</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={String(member.id)}>
                            {member.name}
                            {member.role === 'OWNER' && (
                              <span className="text-muted-foreground">(owner)</span>
                            )}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              {/* Date Picker Field */}
              <Controller
                name="dueDate"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field className="w-full">
                    <FieldLabel>Due Date</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        readOnly
                        value={field.value ? field.value.toLocaleDateString() : ''}
                        placeholder="Select a date"
                      />
                      <InputGroupAddon align="inline-end">
                        <Popover>
                          <PopoverTrigger asChild>
                            <InputGroupButton
                              variant="ghost"
                              size="icon-xs"
                              aria-label="Select date"
                            >
                              <CalendarIcon />
                            </InputGroupButton>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="end">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                            />
                          </PopoverContent>
                        </Popover>
                      </InputGroupAddon>
                    </InputGroup>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>
            {rootError && (
              <p
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {rootError.message}
              </p>
            )}
          </form>

          <DialogFooter>
            <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" form={`form-add-task-${statusKey}`} disabled={isSaving}>
              {isSaving && <Spinner />}
              {isSaving ? 'Saving…' : 'Add task'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
