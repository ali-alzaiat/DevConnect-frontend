import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useSuggestTasks } from '@/api/generated/ai/ai';
import type { SuggestedTaskDto } from '@/api/model';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import TaskPriorityTag from '@/components/projects/TaskPriorityTag/TaskPriorityTag';
import { TaskPriority } from '@/components/projects/TaskPriorityTag/constants';
import { getErrorMessage } from '@/lib/utils';
import AiActionButton from './AiActionButton';

type SuggestTasksDialogProps = {
  projectId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const toChecklist = (tasks: SuggestedTaskDto[]) =>
  tasks.map((task) => `- [ ] ${task.title}: ${task.description}`).join('\n');

/**
 * Breaks a project goal into suggested tasks. Nothing is saved: the user reads
 * the list and copies it, then adds the tasks they want to the board.
 */
const SuggestTasksDialog = ({ projectId, open, onOpenChange }: SuggestTasksDialogProps) => {
  const [goal, setGoal] = useState('');
  const [copied, setCopied] = useState(false);
  const suggestions = useSuggestTasks<Error>();
  const tasks = suggestions.data?.tasks ?? [];

  const suggest = () => {
    setCopied(false);
    suggestions.mutate({ id: projectId, data: { goal: goal.trim() || undefined } });
  };

  const copy = async () => {
    await navigator.clipboard.writeText(toChecklist(tasks));
    setCopied(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Suggest tasks</DialogTitle>
          <DialogDescription>
            AI reads the project and the tasks already on the board, then proposes next steps.
            Nothing is added until you do it.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          <Label htmlFor="ai-goal">What do you want to get done? (optional)</Label>
          <Textarea
            id="ai-goal"
            placeholder="e.g. Ship a public beta with sign-up and billing"
            value={goal}
            maxLength={2000}
            onChange={(event) => setGoal(event.target.value)}
          />
        </div>

        {suggestions.isPending && (
          <div className="space-y-3" role="status" aria-label="Writing suggestions">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-12 w-full" />
            ))}
          </div>
        )}

        {suggestions.isError && (
          <p className="text-sm text-destructive">{getErrorMessage(suggestions.error)}</p>
        )}

        {suggestions.isSuccess && tasks.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No new tasks to suggest. Try describing the goal in more detail.
          </p>
        )}

        {tasks.length > 0 && !suggestions.isPending && (
          <ol className="max-h-80 divide-y overflow-y-auto rounded-lg border">
            {tasks.map((task) => (
              <li key={task.title} className="flex flex-col gap-1 px-4 py-3">
                <div className="flex items-start gap-3">
                  <span className="font-medium leading-snug">{task.title}</span>
                  <TaskPriorityTag
                    priority={task.priority.toLowerCase() as TaskPriority}
                    className="ml-auto shrink-0 pt-0.5"
                  />
                </div>
                {task.description && (
                  <p className="text-sm text-muted-foreground">{task.description}</p>
                )}
              </li>
            ))}
          </ol>
        )}

        <DialogFooter className="items-center gap-2 sm:justify-between">
          <p className="text-xs text-muted-foreground">Written by AI and can be wrong</p>
          <div className="flex gap-2">
            {tasks.length > 0 && !suggestions.isPending && (
              <Button variant="outline" size="sm" onClick={copy}>
                {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy as checklist'}
              </Button>
            )}
            <AiActionButton
              variant="default"
              label={suggestions.isSuccess ? 'Suggest again' : 'Suggest'}
              onClick={suggest}
              disabled={suggestions.isPending}
            />
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SuggestTasksDialog;
