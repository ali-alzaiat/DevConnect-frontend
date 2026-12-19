import { useQueryClient } from '@tanstack/react-query';
import {
  getGetTagQueryKey,
  getGetUserProfileQueryKey,
  useFollowTag,
  useFollowUser,
  useUnfollowTag,
  useUnfollowUser
} from '@/api/generated/follows/follows';
import type { FollowStateDto } from '@/api/model';

type FollowToggle = {
  /** Follows when not following, unfollows when following */
  toggle: (isFollowing: boolean) => Promise<FollowStateDto>;
  isPending: boolean;
};

/**
 * Follow or unfollow a person. The profile header is patched from the
 * response, and every follower/following list is refetched, since the
 * person's "Following" state shows in other people's lists too.
 */
export const useFollowPerson = (userId: number): FollowToggle => {
  const queryClient = useQueryClient();
  const onSuccess = (state: FollowStateDto) => {
    queryClient.setQueryData(getGetUserProfileQueryKey(userId), (old: object | undefined) =>
      old ? { ...old, ...state } : old
    );
    // Lists are keyed by the person whose list it is, so refetch them all
    void queryClient.invalidateQueries({
      predicate: ({ queryKey }) => {
        const path = String(queryKey[0]);
        return path.endsWith('/followers') || path.endsWith('/following');
      }
    });
    // Your own following count changed too
    void queryClient.invalidateQueries({
      predicate: ({ queryKey }) => String(queryKey[0]).endsWith('/profile')
    });
  };
  const follow = useFollowUser({ mutation: { onSuccess } });
  const unfollow = useUnfollowUser({ mutation: { onSuccess } });

  return {
    toggle: (isFollowing) =>
      isFollowing ? unfollow.mutateAsync({ id: userId }) : follow.mutateAsync({ id: userId }),
    isPending: follow.isPending || unfollow.isPending
  };
};

/**
 * Follow or unfollow a tag, patching its page header and refetching
 * followed-tag lists. `name` is the tag as stored; it is URL-encoded here.
 */
export const useFollowTagToggle = (tag: string): FollowToggle => {
  const queryClient = useQueryClient();
  const name = encodeURIComponent(tag);
  const onSuccess = (state: FollowStateDto) => {
    queryClient.setQueryData(getGetTagQueryKey(name), (old: object | undefined) =>
      old ? { ...old, ...state } : old
    );
    void queryClient.invalidateQueries({
      predicate: ({ queryKey }) => {
        const path = String(queryKey[0]);
        return path.endsWith('/followed-tags') || path.endsWith('/profile');
      }
    });
  };
  const follow = useFollowTag({ mutation: { onSuccess } });
  const unfollow = useUnfollowTag({ mutation: { onSuccess } });

  return {
    toggle: (isFollowing) =>
      isFollowing ? unfollow.mutateAsync({ name }) : follow.mutateAsync({ name }),
    isPending: follow.isPending || unfollow.isPending
  };
};
