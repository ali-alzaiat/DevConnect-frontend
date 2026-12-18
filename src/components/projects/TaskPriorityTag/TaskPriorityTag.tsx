import { SignalHigh, SignalLow, SignalMedium } from 'lucide-react';
import { TaskPriority } from './constants';
import { cn } from '@/lib/utils';

type TaskPriorityTagProps = {
  priority: TaskPriority;
  className?: string;
};

const PriorityConfig = {
  [TaskPriority.HIGH]: { label: 'High', icon: SignalHigh, className: 'text-priority-high' },
  [TaskPriority.MEDIUM]: { label: 'Medium', icon: SignalMedium, className: 'text-priority-medium' },
  [TaskPriority.LOW]: { label: 'Low', icon: SignalLow, className: 'text-priority-low' }
};

/** Priority as signal bars plus a word, so it reads without relying on color. */
const TaskPriorityTag = ({ priority, className }: TaskPriorityTagProps) => {
  const { label, icon: Icon, className: tone } = PriorityConfig[priority];
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', tone, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
};

export default TaskPriorityTag;
