import { useId } from 'react';
import type { Visibility } from '@/api/model';
import { cn } from '@/lib/utils';
import { VISIBILITY_OPTIONS } from './constants';

type VisibilityFieldProps = {
  value: Visibility;
  onChange: (value: Visibility) => void;
  /** What is being shared, used in the screen reader label ("article"). */
  noun?: string;
  disabled?: boolean;
  className?: string;
};

/**
 * Three cards to pick who can see an item. Native radio inputs keep arrow-key
 * navigation and form semantics; the cards are only their styling.
 */
const VisibilityField = ({
  value,
  onChange,
  noun = 'item',
  disabled,
  className
}: VisibilityFieldProps) => {
  const name = useId();

  return (
    <div
      role="radiogroup"
      aria-label={`Who can see this ${noun}`}
      className={cn('grid gap-2 sm:grid-cols-3', className)}
    >
      {VISIBILITY_OPTIONS.map(({ value: option, label, description, icon: Icon }) => {
        const checked = value === option;
        return (
          <label
            key={option}
            className={cn(
              'relative flex cursor-pointer flex-col gap-1 rounded-lg border bg-card p-3 text-sm transition-colors hover:border-foreground/25',
              'has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
              checked && 'border-primary bg-primary/5 hover:border-primary',
              disabled && 'cursor-not-allowed opacity-60'
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            <span className="flex items-center gap-2 font-medium">
              <Icon
                aria-hidden="true"
                className={cn('size-4', checked ? 'text-primary' : 'text-muted-foreground')}
              />
              {label}
            </span>
            <span className="text-xs leading-snug text-muted-foreground">{description}</span>
          </label>
        );
      })}
    </div>
  );
};

export default VisibilityField;
