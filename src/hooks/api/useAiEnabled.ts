import { useGetAiUsage } from '@/api/generated/ai/ai';

/**
 * True when the backend has AI helpers turned on. AI buttons are hidden until
 * this is known, so users never see a button that can only fail.
 */
export const useAiEnabled = () => {
  const { data } = useGetAiUsage({ query: { staleTime: 5 * 60 * 1000, retry: false } });
  return data?.enabled === true;
};
