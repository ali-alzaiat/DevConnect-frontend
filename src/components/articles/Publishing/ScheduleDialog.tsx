import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { defaultScheduleTime, formatPublishTime, isValidScheduleTime } from '@/lib/publishing';
import PublishTimeField from './PublishTimeField';

type ScheduleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The current schedule, when changing one. */
  initial?: string | null;
  onSchedule: (publishAt: Date) => Promise<unknown>;
  pending?: boolean;
};

/** Picks when a draft goes live, or moves an existing schedule. */
const ScheduleDialog = ({
  open,
  onOpenChange,
  initial,
  onSchedule,
  pending
}: ScheduleDialogProps) => {
  const [when, setWhen] = useState(() => (initial ? new Date(initial) : defaultScheduleTime()));
  const [error, setError] = useState<string>();

  const submit = async () => {
    if (!isValidScheduleTime(when)) {
      setError('Pick a time at least a minute from now.');
      return;
    }
    try {
      await onSchedule(when);
      toast.success(`Scheduled for ${formatPublishTime(when)}`, {
        description: 'Only you can see it until then.'
      });
      onOpenChange(false);
    } catch {
      toast.error("Couldn't schedule the article. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? 'Change the publish time' : 'Schedule this article'}</DialogTitle>
          <DialogDescription>
            It goes live by itself at this time. Until then only you can see it.
          </DialogDescription>
        </DialogHeader>
        <PublishTimeField
          value={when}
          onChange={(next) => {
            setWhen(next);
            setError(undefined);
          }}
          error={error}
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={submit} disabled={pending}>
            <CalendarClock /> {pending ? 'Scheduling...' : 'Schedule'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleDialog;
