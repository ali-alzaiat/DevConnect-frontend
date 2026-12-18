import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import {
  getGetAllArticlesQueryKey,
  getGetArticleByIdQueryKey,
  useUpdateArticle
} from '@/api/generated/articles/articles';
import {
  getGetAllProjectsQueryKey,
  getGetProjectByIdQueryKey,
  useUpdateProject
} from '@/api/generated/projects/projects';
import {
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey,
  useUpdateSnippet
} from '@/api/generated/snippets/snippets';
import type { Visibility } from '@/api/model';

/**
 * After a visibility change, patch the open detail page in place (update
 * responses carry no `permission`, so the cached one is kept) and refetch
 * every list, since the item may have joined or left other people's lists.
 */
const useSyncVisibility = () => {
  const queryClient = useQueryClient();
  return (detailKey: QueryKey, listKey: QueryKey, visibility: Visibility) => {
    queryClient.setQueryData(detailKey, (old: object | undefined) =>
      old ? { ...old, visibility } : old
    );
    void queryClient.invalidateQueries({ queryKey: listKey });
  };
};

/** Changes who can see an article. Only its author or an admin may call it. */
export const useChangeArticleVisibility = (id: number) => {
  const sync = useSyncVisibility();
  const { mutateAsync, isPending } = useUpdateArticle({
    mutation: {
      onSuccess: (article) =>
        sync(getGetArticleByIdQueryKey(id), getGetAllArticlesQueryKey(), article.visibility)
    }
  });
  return {
    changeVisibility: (visibility: Visibility) => mutateAsync({ id, data: { visibility } }),
    isPending
  };
};

/** Changes who can see a snippet. Only its creator or an admin may call it. */
export const useChangeSnippetVisibility = (id: number) => {
  const sync = useSyncVisibility();
  const { mutateAsync, isPending } = useUpdateSnippet({
    mutation: {
      onSuccess: (snippet) =>
        sync(getGetSnippetByIdQueryKey(id), getGetAllSnippetsQueryKey(), snippet.visibility)
    }
  });
  return {
    changeVisibility: (visibility: Visibility) => mutateAsync({ id, data: { visibility } }),
    isPending
  };
};

/** Changes who can see a project. Only its owner or an admin may call it. */
export const useChangeProjectVisibility = (id: number) => {
  const sync = useSyncVisibility();
  const { mutateAsync, isPending } = useUpdateProject({
    mutation: {
      onSuccess: (project) =>
        sync(getGetProjectByIdQueryKey(id), getGetAllProjectsQueryKey(), project.visibility)
    }
  });
  return {
    changeVisibility: (visibility: Visibility) => mutateAsync({ id, data: { visibility } }),
    isPending
  };
};
