import type { TaskStatusCounts } from '@/lib/projectUtils';
import { cn } from '@/lib/utils';

type TaskProgressProps = {
  counts: TaskStatusCounts;
  className?: string;
  /** Show the "3 of 8 done" line under the bar. */
  showLabel?: boolean;
};

/**
 * One bar split into done, in progress and to do, so a project's state reads
 * at a glance.
 */
const TaskProgress = ({ counts, className, showLabel = true }: TaskProgressProps) => {
  const { todo, doing, done, total } = counts;
  const pct = (n: number) => (total === 0 ? 0 : (n / total) * 100);
  const label =
    total === 0
      ? 'No tasks yet'
      : `${done} of ${total} done${doing ? `, ${doing} in progress` : ''}`;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        role="img"
        aria-label={label}
        className="flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-muted"
      >
        {done > 0 && <span className="bg-done" style={{ width: `${pct(done)}%` }} />}
        {doing > 0 && <span className="bg-doing" style={{ width: `${pct(doing)}%` }} />}
        {todo > 0 && <span className="bg-todo/45" style={{ width: `${pct(todo)}%` }} />}
      </div>
      {showLabel && <p className="text-xs text-muted-foreground tabular-nums">{label}</p>}
    </div>
  );
};

export default TaskProgress;
