import type { ReactNode } from 'react';
import { FolderCode } from 'lucide-react';
import {
  Empty,
  EmptyContent as EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '../ui/empty';
import { cn } from '@/lib/utils';

interface EmptyContentProps {
  icon?: ReactNode;
  title?: string;
  description?: string;
  /** A button that fixes the empty state, such as "New project". */
  action?: ReactNode;
  className?: string;
}

const EmptyContent = ({
  icon = <FolderCode />,
  title = 'No data',
  description = '',
  action,
  className
}: EmptyContentProps) => {
  return (
    <Empty className={cn('border border-dashed border-border py-14', className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle className="text-base">{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyActions>{action}</EmptyActions>}
    </Empty>
  );
};

export default EmptyContent;
