import {
  useRestoreSnippetRevision as useGeneratedRestoreSnippetRevision,
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey,
  getGetSnippetRevisionsQueryKey
} from '@/api/generated/snippets/snippets';
import { useQueryClient } from '@tanstack/react-query';

/** Puts an older version back and refreshes the snippet, its history and the list. */
export const useRestoreSnippetRevision = () => {
  const queryClient = useQueryClient();
  return useGeneratedRestoreSnippetRevision({
    mutation: {
      onSuccess: (_data, { id }) => {
        void queryClient.invalidateQueries({ queryKey: getGetAllSnippetsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getGetSnippetByIdQueryKey(id) });
        void queryClient.invalidateQueries({ queryKey: getGetSnippetRevisionsQueryKey(id) });
      }
    }
  });
};
