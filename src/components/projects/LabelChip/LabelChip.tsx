import { cn } from '@/lib/utils';
import { labelTone } from './constants';

type LabelChipProps = {
  name: string;
  color: string;
  className?: string;
};

/** A task label: its name on a tint of its color. */
const LabelChip = ({ name, color, className }: LabelChipProps) => (
  <span
    className={cn(
      'inline-flex max-w-full items-center truncate rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium',
      labelTone(color).chip,
      className
    )}
  >
    {name}
  </span>
);

export default LabelChip;
