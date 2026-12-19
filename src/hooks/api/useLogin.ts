import {
  getCheckLoginStatusQueryKey,
  useLogin as useLoginGenerated
} from '@/api/generated/auth/auth';
import type { LoginResponseDto } from '@/api/model';
import { getErrorMessage } from '@/lib/utils';
import { setAccessToken } from '@/lib/authSession';
import { useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const useLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  return useLoginGenerated({
    mutation: {
      onSuccess: async (response) => {
        const { token } = response as LoginResponseDto;
        // Kept in memory only; the refresh token arrives as an httpOnly cookie.
        setAccessToken(token);
        // Wait for the signed-in user before leaving the login page, so the
        // protected routes don't bounce back here while it loads.
        await queryClient.invalidateQueries({ queryKey: getCheckLoginStatusQueryKey() });

        const searchParams = new URLSearchParams(location.search);
        const redirectTo = searchParams.get('redirectTo') || '/home';

        navigate(redirectTo, { replace: true });
      },
      onError: (error: Error) => {
        toast.error(getErrorMessage(error));
      }
    }
  });
};

export default useLogin;
