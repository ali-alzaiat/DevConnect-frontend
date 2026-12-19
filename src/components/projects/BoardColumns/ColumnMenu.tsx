import { ArrowLeft, ArrowRight, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

type ColumnMenuProps = {
  columnName: string;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
};

/** The "…" menu in a column header: edit, move and delete the column. */
const ColumnMenu = ({
  columnName,
  canMoveLeft,
  canMoveRight,
  canDelete,
  onEdit,
  onMove,
  onDelete
}: ColumnMenuProps) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        size="icon"
        className="size-6 text-muted-foreground"
        aria-label={`Column options for ${columnName}`}
      >
        <MoreHorizontal />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-44">
      <DropdownMenuItem onSelect={onEdit}>
        <Pencil />
        Edit column
      </DropdownMenuItem>
      <DropdownMenuItem disabled={!canMoveLeft} onSelect={() => onMove(-1)}>
        <ArrowLeft />
        Move left
      </DropdownMenuItem>
      <DropdownMenuItem disabled={!canMoveRight} onSelect={() => onMove(1)}>
        <ArrowRight />
        Move right
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" disabled={!canDelete} onSelect={onDelete}>
        <Trash2 />
        Delete column
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export default ColumnMenu;
