import { Globe2, Link2, Lock, type LucideIcon } from 'lucide-react';
import { Visibility } from '@/api/model';

export type VisibilityOption = {
  value: Visibility;
  label: string;
  /** One line on who can see it, shown in the picker. */
  description: string;
  icon: LucideIcon;
};

/** Ordered from most to least open, which is how the picker lists them. */
export const VISIBILITY_OPTIONS: VisibilityOption[] = [
  {
    value: Visibility.PUBLIC,
    label: 'Public',
    description: 'Everyone on DevConnect can find it in lists and search.',
    icon: Globe2
  },
  {
    value: Visibility.UNLISTED,
    label: 'Unlisted',
    description: 'Anyone with the link can open it. It stays out of lists.',
    icon: Link2
  },
  {
    value: Visibility.PRIVATE,
    label: 'Private',
    description: 'Only you and the people you share it with.',
    icon: Lock
  }
];

export const VISIBILITY_BY_VALUE = Object.fromEntries(
  VISIBILITY_OPTIONS.map((option) => [option.value, option])
) as Record<Visibility, VisibilityOption>;

/** New content starts private, matching the backend default. */
export const DEFAULT_VISIBILITY: Visibility = Visibility.PRIVATE;
