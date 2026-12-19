import {
  useUpdateSnippet as useGeneratedUpdateSnippet,
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey
} from '@/api/generated/snippets/snippets';
import { useQueryClient } from '@tanstack/react-query';

/** Saves changes to a snippet and refreshes the list and that snippet's page. */
export const useUpdateSnippet = () => {
  const queryClient = useQueryClient();
  return useGeneratedUpdateSnippet({
    mutation: {
      onSuccess: (_data, { id }) => {
        void queryClient.invalidateQueries({ queryKey: getGetAllSnippetsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetSnippetByIdQueryKey(id) });
      }
    }
  });
};
