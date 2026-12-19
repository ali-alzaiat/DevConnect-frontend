import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getCheckLoginStatusQueryKey, useCheckLoginStatus } from '@/api/generated/auth/auth';
import { useUpdatePreferences } from '@/api/generated/users/users';
import type { UserResponseDTO } from '@/api/model';
import type { Theme } from '@/contexts/ThemeContext';

const themes: readonly string[] = ['light', 'dark', 'system'] satisfies Theme[];
const queryKey = getCheckLoginStatusQueryKey();

const isTheme = (value: unknown): value is Theme =>
  typeof value === 'string' && themes.includes(value);

/**
 * The theme saved on the signed-in user's account, and a way to save a new one,
 * so the choice follows them to every device.
 *
 * Reads from the same `/v1/auth/me` cache entry the app already loads, so it
 * adds no request on start. Saving updates that cache straight away and rolls
 * it back, with a toast, if the server refuses. When nobody is signed in, `savedTheme` is
 * undefined and `save` does nothing.
 */
export const useThemePreference = () => {
  const queryClient = useQueryClient();
  const { data: user } = useCheckLoginStatus();
  const signedIn = user != null;

  const setCachedTheme = useCallback(
    (theme: Theme) =>
      queryClient.setQueryData<UserResponseDTO>(queryKey, (old) =>
        old ? { ...old, preferences: { language: 'en', ...old.preferences, theme } } : old
      ),
    [queryClient]
  );

  const { mutate } = useUpdatePreferences({
    mutation: {
      onMutate: async ({ data }) => {
        await queryClient.cancelQueries({ queryKey });
        const previous = queryClient.getQueryData<UserResponseDTO>(queryKey);
        if (data.theme) setCachedTheme(data.theme);
        return { previous };
      },
      onError: (_error, _variables, context) => {
        queryClient.setQueryData(queryKey, context?.previous);
        toast.error("Couldn't save your theme. Please try again.");
      },
      onSuccess: (preferences) => {
        queryClient.setQueryData<UserResponseDTO>(queryKey, (old) =>
          old ? { ...old, preferences } : old
        );
      }
    }
  });

  /** Saves `theme` to the account. `onFailed` runs if the server refuses it. */
  const save = useCallback(
    (theme: Theme, onFailed?: () => void) => {
      if (signedIn) mutate({ data: { theme } }, { onError: onFailed });
    },
    [signedIn, mutate]
  );

  const saved = user?.preferences?.theme;
  return { savedTheme: isTheme(saved) ? saved : undefined, save };
};
