import { useResetPassword as useResetPasswordGenerated } from '@/api/generated/auth/auth';
import { getErrorMessage } from '@/lib/utils';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

/** Sets a new password from a reset link token, then sends the user to login. */
const useResetPassword = () => {
  const navigate = useNavigate();
  return useResetPasswordGenerated({
    mutation: {
      onSuccess: () => {
        navigate('/login');
        toast.success('Password reset. You can now log in.');
      },
      onError(error: Error) {
        toast.error(getErrorMessage(error));
      }
    }
  });
};

export default useResetPassword;
