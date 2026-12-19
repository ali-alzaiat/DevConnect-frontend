import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { logout as endSession } from '@/api/generated/auth/auth';
import { clearAccessToken } from '@/lib/authSession';

/**
 * Signs the user out: the backend revokes the refresh token and clears its
 * cookie, then the in-memory access token and all cached data are dropped.
 */
export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logout = async () => {
    try {
      await endSession();
    } catch {
      // Sign out locally even if the server can't be reached; the refresh
      // token then simply expires.
    }
    clearAccessToken();
    queryClient.clear();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return { logout };
};
