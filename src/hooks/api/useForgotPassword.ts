import { useForgotPassword as useForgotPasswordGenerated } from '@/api/generated/auth/auth';
import { getErrorMessage } from '@/lib/utils';
import { toast } from 'sonner';

/** Requests a password reset email. Errors are shown as a toast. */
const useForgotPassword = () => {
  return useForgotPasswordGenerated({
    mutation: {
      onError(error: Error) {
        toast.error(getErrorMessage(error));
      }
    }
  });
};

export default useForgotPassword;
