import { Settings2, Tag } from 'lucide-react';
import { Label } from '@/api/model';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { labelTone } from '../LabelChip/constants';

type TaskLabelsMenuProps = {
  taskTitle: string;
  labels: Label[];
  selected: number[];
  onChange: (labelIds: number[]) => void;
  onManage: () => void;
  className?: string;
};

/** A small tag button on a card that ticks the task's labels on and off. */
const TaskLabelsMenu = ({
  taskTitle,
  labels,
  selected,
  onChange,
  onManage,
  className
}: TaskLabelsMenuProps) => {
  const toggle = (id: number, checked: boolean) =>
    onChange(checked ? [...selected, id] : selected.filter((labelId) => labelId !== id));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Labels for ${taskTitle}`}
        // Keep a click on the button from starting a card drag
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          'grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
          className
        )}
      >
        <Tag className="size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Labels</DropdownMenuLabel>
        {labels.map((label) => (
          <DropdownMenuCheckboxItem
            key={label.id}
            checked={selected.includes(label.id)}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={(checked) => toggle(label.id, checked)}
          >
            <span
              aria-hidden="true"
              className={cn('size-2.5 rounded-full', labelTone(label.color).swatch)}
            />
            <span className="truncate">{label.name}</span>
          </DropdownMenuCheckboxItem>
        ))}
        {labels.length === 0 && (
          <p className="px-2 py-1.5 text-sm text-muted-foreground">No labels yet.</p>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onManage}>
          <Settings2 />
          Manage labels
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default TaskLabelsMenu;
