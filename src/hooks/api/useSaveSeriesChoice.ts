import { useQueryClient } from '@tanstack/react-query';
import { getGetMySeriesQueryKey, useCreateSeries } from '@/api/generated/series/series';
import type { SeriesChoice } from '@/components/articles/types';

/**
 * Turns the series field of the article form into the `seriesId` to send:
 * creates the series first when the author typed a new name.
 * Returns null for "no series".
 */
export const useSaveSeriesChoice = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: createSeries, isPending } = useCreateSeries();

  const resolveSeriesId = async (choice: SeriesChoice): Promise<number | null> => {
    if (choice.kind === 'none') return null;
    if (choice.kind === 'existing') return choice.id;
    const series = await createSeries({ data: { title: choice.title.trim() } });
    await queryClient.invalidateQueries({ queryKey: getGetMySeriesQueryKey() });
    return series.id;
  };

  return { resolveSeriesId, isPending };
};
