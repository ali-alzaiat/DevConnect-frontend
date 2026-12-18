import { ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import type { Visibility } from '@/api/model';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { VISIBILITY_BY_VALUE, VISIBILITY_OPTIONS } from './constants';

type VisibilityMenuProps = {
  value: Visibility;
  /** Saves the new value; the menu reports success or failure. */
  onChange: (value: Visibility) => Promise<unknown>;
  pending?: boolean;
};

/** The owner's control on a detail page: shows who can see it and changes it in place. */
const VisibilityMenu = ({ value, onChange, pending }: VisibilityMenuProps) => {
  const { label, icon: Icon } = VISIBILITY_BY_VALUE[value];

  const change = async (next: Visibility) => {
    try {
      await onChange(next);
      toast.success(`Now ${VISIBILITY_BY_VALUE[next].label.toLowerCase()}`, {
        description: VISIBILITY_BY_VALUE[next].description
      });
    } catch {
      toast.error("Couldn't change who can see this. Try again.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={pending} aria-label={`Visibility: ${label}`}>
          <Icon /> {label} <ChevronDown className="opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Who can see this</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            if (next !== value) void change(next as Visibility);
          }}
        >
          {VISIBILITY_OPTIONS.map(
            ({ value: option, label: optionLabel, description, icon: OptionIcon }) => (
              <DropdownMenuRadioItem key={option} value={option} className="items-start py-2">
                <span className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-2 font-medium">
                    <OptionIcon className="size-4" /> {optionLabel}
                  </span>
                  <span className="text-xs text-muted-foreground">{description}</span>
                </span>
              </DropdownMenuRadioItem>
            )
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default VisibilityMenu;
