import { LabelColor } from '@/api/model';

/** Tailwind classes per label color: a tinted chip and a solid swatch */
export const LABEL_TONES: Record<LabelColor, { chip: string; swatch: string }> = {
  gray: { chip: 'bg-label-gray/12 text-label-gray', swatch: 'bg-label-gray' },
  red: { chip: 'bg-label-red/12 text-label-red', swatch: 'bg-label-red' },
  orange: { chip: 'bg-label-orange/12 text-label-orange', swatch: 'bg-label-orange' },
  yellow: { chip: 'bg-label-yellow/15 text-label-yellow', swatch: 'bg-label-yellow' },
  green: { chip: 'bg-label-green/12 text-label-green', swatch: 'bg-label-green' },
  teal: { chip: 'bg-label-teal/12 text-label-teal', swatch: 'bg-label-teal' },
  blue: { chip: 'bg-label-blue/12 text-label-blue', swatch: 'bg-label-blue' },
  purple: { chip: 'bg-label-purple/12 text-label-purple', swatch: 'bg-label-purple' },
  pink: { chip: 'bg-label-pink/12 text-label-pink', swatch: 'bg-label-pink' }
};

export const labelTone = (color: string) => LABEL_TONES[color as LabelColor] ?? LABEL_TONES.gray;
