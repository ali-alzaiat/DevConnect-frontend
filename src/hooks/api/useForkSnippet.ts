import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import {
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey,
  useForkSnippet as useGeneratedForkSnippet
} from '@/api/generated/snippets/snippets';

/**
 * Forks a snippet into the user's own private copy, then opens the copy.
 * The original's fork count and every snippet list are refetched.
 */
export const useForkSnippet = (id: number) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { mutate, isPending } = useGeneratedForkSnippet({
    mutation: {
      onSuccess: (fork) => {
        // The response is the full detail, so the new page opens without a refetch
        queryClient.setQueryData(getGetSnippetByIdQueryKey(fork.id), fork);
        void queryClient.invalidateQueries({ queryKey: getGetSnippetByIdQueryKey(id) });
        void queryClient.invalidateQueries({ queryKey: getGetAllSnippetsQueryKey() });
        toast.success('Forked', {
          description: 'This copy is yours and private. Edit it or share it when you are ready.'
        });
        void navigate(`/snippets/${fork.id}`);
      },
      onError: () => {
        toast.error("Couldn't fork this snippet. Try again.");
      }
    }
  });
  return { fork: () => mutate({ id }), isPending };
};
