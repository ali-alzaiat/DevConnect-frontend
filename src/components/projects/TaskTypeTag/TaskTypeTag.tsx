import { Bug, FileText, Puzzle, Wrench } from 'lucide-react';
import { TaskType } from './constants';
import { cn } from '@/lib/utils';

type TaskTypeTagProps = {
  type: TaskType;
  className?: string;
};

const TypeConfig = {
  [TaskType.FEATURE]: { label: 'Feature', icon: Puzzle, className: 'text-project bg-project/10' },
  [TaskType.BUG]: { label: 'Bug', icon: Bug, className: 'text-destructive bg-destructive/10' },
  [TaskType.CHORE]: { label: 'Chore', icon: Wrench, className: 'text-muted-foreground bg-muted' },
  [TaskType.DOCS]: { label: 'Docs', icon: FileText, className: 'text-article bg-article/10' }
};

const TaskTypeTag = ({ type, className }: TaskTypeTagProps) => {
  const { label, icon: Icon, className: tone } = TypeConfig[type];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium',
        tone,
        className
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
};

export default TaskTypeTag;
