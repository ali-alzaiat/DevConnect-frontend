import { useMemo } from 'react';
import type { ActivityResponseDto } from '@/api/model';
import { buildHeatmap, describeDay, type HeatmapCell } from '@/lib/profileUtils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const LEVEL_CLASSES: Record<HeatmapCell['level'], string> = {
  0: 'bg-muted',
  1: 'bg-primary/25',
  2: 'bg-primary/50',
  3: 'bg-primary/75',
  4: 'bg-primary'
};

const MONTH = new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' });
const DAY = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
});
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);

type ActivityHeatmapProps = {
  activity?: ActivityResponseDto;
  isLoading?: boolean;
  /** Says whose work is counted, under the title */
  isMe: boolean;
};

/**
 * A year of articles, snippets and finished tasks as a calendar of squares,
 * one column per week. Darker squares mean busier days.
 */
const ActivityHeatmap = ({ activity, isLoading, isMe }: ActivityHeatmapProps) => {
  const weeks = useMemo(() => (activity ? buildHeatmap(activity) : []), [activity]);

  // A month label sits above the first week that starts in that month
  const months = useMemo(
    () =>
      weeks.map((week, index) => {
        const first = week[0]?.date;
        if (!first) return '';
        const prev = weeks[index - 1]?.[0]?.date;
        const month = toDate(first).getUTCMonth();
        return prev === undefined || toDate(prev).getUTCMonth() !== month
          ? MONTH.format(toDate(first))
          : '';
      }),
    [weeks]
  );

  return (
    <section aria-labelledby="profile-activity">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="profile-activity" className="text-lg font-semibold">
          Activity
        </h2>
        {activity && (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">{activity.total}</span>{' '}
            {isMe ? 'things you made or finished' : 'public things made or finished'} in the last
            year
          </p>
        )}
      </div>
      {isLoading || !activity ? (
        <Skeleton className="h-[120px] w-full rounded-xl" />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card p-4">
          <div
            role="img"
            aria-label={`Activity calendar: ${activity.total} items in the last year`}
            className="flex min-w-[560px] gap-[3px]"
          >
            {weeks.map((week, w) => (
              <div key={week[0]?.date ?? w} className="flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className="h-4 overflow-visible text-[10px] leading-none text-muted-foreground whitespace-nowrap">
                  {months[w]}
                </span>
                {/* Pad the first week so its days sit on the right weekday rows */}
                {w === 0 &&
                  Array.from({ length: toDate(week[0].date).getUTCDay() }, (_, i) => (
                    <span key={`pad-${i}`} className="aspect-square w-full" />
                  ))}
                {week.map((cell) =>
                  cell.future ? (
                    <span key={cell.date} className="aspect-square w-full" />
                  ) : (
                    <Tooltip key={cell.date}>
                      <TooltipTrigger asChild>
                        <span
                          data-level={cell.level}
                          className={cn(
                            'aspect-square w-full rounded-[2px]',
                            LEVEL_CLASSES[cell.level]
                          )}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <span className="font-medium">{describeDay(cell)}</span>
                        <span className="block opacity-80">{DAY.format(toDate(cell.date))}</span>
                      </TooltipContent>
                    </Tooltip>
                  )
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
            Less
            {([0, 1, 2, 3, 4] as const).map((level) => (
              <span
                key={level}
                aria-hidden="true"
                className={cn('size-[11px] rounded-[3px]', LEVEL_CLASSES[level])}
              />
            ))}
            More
          </div>
        </div>
      )}
    </section>
  );
};

export default ActivityHeatmap;
