import { useQueryClient } from '@tanstack/react-query';
import {
  getListApiTokensQueryKey,
  useCreateApiToken as useGeneratedCreateApiToken,
  useRevokeApiToken as useGeneratedRevokeApiToken
} from '@/api/generated/api-tokens/api-tokens';

/** Creates a personal API token and refreshes the token list. */
export const useCreateApiToken = () => {
  const queryClient = useQueryClient();
  return useGeneratedCreateApiToken({
    mutation: {
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: getListApiTokensQueryKey() })
    }
  });
};

/** Revokes a personal API token and refreshes the token list. */
export const useRevokeApiToken = () => {
  const queryClient = useQueryClient();
  return useGeneratedRevokeApiToken({
    mutation: {
      onSuccess: () => void queryClient.invalidateQueries({ queryKey: getListApiTokensQueryKey() })
    }
  });
};
