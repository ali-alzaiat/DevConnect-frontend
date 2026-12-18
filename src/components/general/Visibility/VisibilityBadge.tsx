import type { Visibility } from '@/api/model';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { VISIBILITY_BY_VALUE } from './constants';

type VisibilityBadgeProps = {
  visibility?: Visibility;
  /**
   * Cards only flag the exceptions (unlisted and private), so public is
   * hidden unless asked for, for example on a detail page.
   */
  showPublic?: boolean;
  className?: string;
};

/** A small pill that says who can see an item. */
const VisibilityBadge = ({ visibility, showPublic = false, className }: VisibilityBadgeProps) => {
  if (!visibility) return null;
  if (visibility === 'PUBLIC' && !showPublic) return null;
  const { label, icon: Icon } = VISIBILITY_BY_VALUE[visibility];

  return (
    <Badge
      variant={visibility === 'PUBLIC' ? 'outline' : 'secondary'}
      className={cn(
        'relative z-10 font-normal',
        visibility === 'PUBLIC' && 'text-primary',
        className
      )}
      title={VISIBILITY_BY_VALUE[visibility].description}
    >
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
};

export default VisibilityBadge;
