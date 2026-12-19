import { Plus, Tags, X } from 'lucide-react';
import { Label } from '@/api/model';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { countActiveFilters, NO_FILTERS } from '@/lib/boardFilters';
import { labelTone } from '../LabelChip/constants';
import { TaskPriority } from '../TaskPriorityTag/constants';
import { AssigneeFilter, BoardFilters } from './types';

const ANY = 'any';

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.HIGH]: 'High',
  [TaskPriority.MEDIUM]: 'Medium',
  [TaskPriority.LOW]: 'Low'
};

type BoardToolbarProps = {
  filters: BoardFilters;
  onFiltersChange: (filters: BoardFilters) => void;
  assignees: { id: number; name: string }[];
  labels: Label[];
  shownCount: number;
  totalCount: number;
  canEdit: boolean;
  onManageLabels: () => void;
  onAddColumn: () => void;
};

/** Filters for the board (assignee, label, priority) and board setup buttons. */
const BoardToolbar = ({
  filters,
  onFiltersChange,
  assignees,
  labels,
  shownCount,
  totalCount,
  canEdit,
  onManageLabels,
  onAddColumn
}: BoardToolbarProps) => {
  const active = countActiveFilters(filters);
  const set = (patch: Partial<BoardFilters>) => onFiltersChange({ ...filters, ...patch });
  const triggerClass = (on: boolean) =>
    cn('h-8 min-w-36 bg-background text-sm', on && 'border-primary/50 bg-primary/5');

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Board">
      <Select
        value={filters.assignee === null ? ANY : String(filters.assignee)}
        onValueChange={(v) =>
          set({
            assignee: v === ANY ? null : v === 'none' ? 'none' : (Number(v) as AssigneeFilter)
          })
        }
      >
        <SelectTrigger
          aria-label="Filter by assignee"
          className={triggerClass(filters.assignee !== null)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Anyone</SelectItem>
          <SelectItem value="none">Unassigned</SelectItem>
          {assignees.length > 0 && <SelectSeparator />}
          {assignees.map((person) => (
            <SelectItem key={person.id} value={String(person.id)}>
              {person.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.label === null ? ANY : String(filters.label)}
        onValueChange={(v) => set({ label: v === ANY ? null : Number(v) })}
      >
        <SelectTrigger
          aria-label="Filter by label"
          className={triggerClass(filters.label !== null)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any label</SelectItem>
          {labels.length > 0 && <SelectSeparator />}
          {labels.map((label) => (
            <SelectItem key={label.id} value={String(label.id)}>
              <span
                aria-hidden="true"
                className={cn('size-2.5 rounded-full', labelTone(label.color).swatch)}
              />
              {label.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.priority ?? ANY}
        onValueChange={(v) => set({ priority: v === ANY ? null : (v as TaskPriority) })}
      >
        <SelectTrigger
          aria-label="Filter by priority"
          className={triggerClass(filters.priority !== null)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any priority</SelectItem>
          <SelectSeparator />
          {Object.values(TaskPriority).map((p) => (
            <SelectItem key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {active > 0 && (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => onFiltersChange(NO_FILTERS)}
          >
            <X />
            Clear filters
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            Showing {shownCount} of {totalCount} tasks
          </span>
        </>
      )}

      {canEdit && (
        <span className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" className="h-8" onClick={onManageLabels}>
            <Tags />
            Labels
          </Button>
          <Button variant="outline" size="sm" className="h-8" onClick={onAddColumn}>
            <Plus />
            Add column
          </Button>
        </span>
      )}
    </div>
  );
};

export default BoardToolbar;
