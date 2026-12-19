import { CalendarClock, FilePen } from 'lucide-react';
import { ArticleStatus } from '@/api/model';
import { Badge } from '@/components/ui/badge';
import { formatPublishTime } from '@/lib/publishing';
import { cn } from '@/lib/utils';

type ArticleStatusBadgeProps = {
  status?: ArticleStatus;
  publishAt?: string | null;
  className?: string;
};

/** Flags drafts and scheduled articles; published articles need no badge. */
const ArticleStatusBadge = ({ status, publishAt, className }: ArticleStatusBadgeProps) => {
  if (status === ArticleStatus.DRAFT) {
    return (
      <Badge variant="secondary" className={cn('relative z-10 font-normal', className)}>
        <FilePen aria-hidden="true" /> Draft
      </Badge>
    );
  }
  if (status === ArticleStatus.SCHEDULED) {
    return (
      <Badge
        variant="outline"
        className={cn('relative z-10 font-normal text-primary', className)}
        title={publishAt ? new Date(publishAt).toLocaleString() : undefined}
      >
        <CalendarClock aria-hidden="true" />
        {publishAt ? `Publishes ${formatPublishTime(publishAt)}` : 'Scheduled'}
      </Badge>
    );
  }
  return null;
};

export default ArticleStatusBadge;
