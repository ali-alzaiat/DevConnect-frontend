import {
  useUpdateSnippet as useGeneratedUpdateSnippet,
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey,
  getGetSnippetRevisionsQueryKey
} from '@/api/generated/snippets/snippets';
import { useQueryClient } from '@tanstack/react-query';

/** Saves changes to a snippet and refreshes the list, that snippet's page and its history. */
export const useUpdateSnippet = () => {
  const queryClient = useQueryClient();
  return useGeneratedUpdateSnippet({
    mutation: {
      onSuccess: (_data, { id }) => {
        void queryClient.invalidateQueries({ queryKey: getGetAllSnippetsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetSnippetByIdQueryKey(id) });
        // A save that changed the content adds a version to the History tab
        void queryClient.invalidateQueries({ queryKey: getGetSnippetRevisionsQueryKey(id) });
      }
    }
  });
};
