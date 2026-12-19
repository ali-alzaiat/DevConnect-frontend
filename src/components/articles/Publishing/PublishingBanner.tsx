import { useState } from 'react';
import { CalendarClock, FilePen, Send, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { ArticleStatus } from '@/api/model';
import { Button } from '@/components/ui/button';
import { formatPublishTime } from '@/lib/publishing';
import ScheduleDialog from './ScheduleDialog';

type PublishingBannerProps = {
  status: ArticleStatus;
  publishAt?: string | null;
  onPublishNow: () => Promise<unknown>;
  onSchedule: (publishAt: Date) => Promise<unknown>;
  onMoveToDrafts: () => Promise<unknown>;
  pending?: boolean;
};

/**
 * The author's bar above a draft or scheduled article: says who can see it
 * and offers the next step (publish now, schedule, or back to drafts).
 */
const PublishingBanner = ({
  status,
  publishAt,
  onPublishNow,
  onSchedule,
  onMoveToDrafts,
  pending
}: PublishingBannerProps) => {
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const scheduled = status === ArticleStatus.SCHEDULED;

  const run = async (action: () => Promise<unknown>, done: string, failed: string) => {
    try {
      await action();
      toast.success(done);
    } catch {
      toast.error(failed);
    }
  };

  return (
    <div
      role="status"
      className="mb-8 flex flex-col gap-3 rounded-lg border bg-muted/40 p-4 sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 items-start gap-3">
        {scheduled ? (
          <CalendarClock aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
        ) : (
          <FilePen aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        )}
        <div className="text-sm">
          <p className="font-medium">
            {scheduled && publishAt
              ? `Scheduled to publish ${formatPublishTime(publishAt)}`
              : 'Draft'}
          </p>
          <p className="text-muted-foreground">Only you can see it until it is published.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {scheduled && (
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() =>
              run(onMoveToDrafts, 'Moved to drafts', "Couldn't cancel the schedule. Try again.")
            }
          >
            <Undo2 /> Back to draft
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => setScheduleOpen(true)}
        >
          <CalendarClock /> {scheduled ? 'Change time' : 'Schedule'}
        </Button>
        <Button
          size="sm"
          disabled={pending}
          onClick={() => run(onPublishNow, 'Article published', "Couldn't publish. Try again.")}
        >
          <Send /> Publish now
        </Button>
      </div>
      {scheduleOpen && (
        <ScheduleDialog
          open={scheduleOpen}
          onOpenChange={setScheduleOpen}
          initial={scheduled ? publishAt : null}
          onSchedule={onSchedule}
          pending={pending}
        />
      )}
    </div>
  );
};

export default PublishingBanner;
