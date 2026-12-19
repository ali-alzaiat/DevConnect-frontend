import { Check } from 'lucide-react';
import { LabelColor } from '@/api/model';
import { cn } from '@/lib/utils';
import { labelTone } from '../LabelChip/constants';

type ColorPickerProps = {
  value: string;
  onChange: (color: LabelColor) => void;
  /** Names the group for screen readers, e.g. "Color for bug" */
  label: string;
};

/** The label colors as a row of round swatches (a radio group). */
const ColorPicker = ({ value, onChange, label }: ColorPickerProps) => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
    {Object.values(LabelColor).map((color) => (
      <button
        key={color}
        type="button"
        role="radio"
        aria-checked={value === color}
        aria-label={color}
        title={color}
        onClick={() => onChange(color)}
        className={cn(
          'grid size-6 place-items-center rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
          labelTone(color).swatch,
          value === color && 'ring-2 ring-foreground/70 ring-offset-2 ring-offset-background'
        )}
      >
        {value === color && <Check className="size-3.5 text-background" aria-hidden="true" />}
      </button>
    ))}
  </div>
);

export default ColorPicker;
