import { useState } from 'react';
import { format, startOfDay } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { combineDateAndTime, localTimeZone, toTimeValue } from '@/lib/publishing';
import { cn } from '@/lib/utils';

type PublishTimeFieldProps = {
  value: Date;
  onChange: (value: Date) => void;
  /** Shown under the inputs, for example "Pick a time in the future". */
  error?: string;
  className?: string;
};

/** A day picker and a time input for when an article goes live, in the reader's own time zone. */
const PublishTimeField = ({ value, onChange, error, className }: PublishTimeFieldProps) => {
  const [open, setOpen] = useState(false);
  const time = toTimeValue(value);

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-44 justify-start font-normal"
              aria-label={`Publish day: ${format(value, 'PPPP')}`}
            >
              <CalendarDays className="text-muted-foreground" />
              {format(value, 'EEE, MMM d, yyyy')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value}
              defaultMonth={value}
              disabled={{ before: startOfDay(new Date()) }}
              onSelect={(day) => {
                if (!day) return;
                onChange(combineDateAndTime(day, time));
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        <Input
          type="time"
          aria-label="Publish time"
          value={time}
          step={300}
          onChange={(event) => {
            if (event.target.value) onChange(combineDateAndTime(value, event.target.value));
          }}
          className="w-32"
        />
        <span className="text-xs text-muted-foreground">{localTimeZone()}</span>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default PublishTimeField;
