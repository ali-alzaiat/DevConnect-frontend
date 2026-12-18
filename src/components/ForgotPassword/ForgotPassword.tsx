import { Controller, useForm } from 'react-hook-form';
import { FieldGroup, Field, FieldLabel, FieldError } from '../ui/field';
import { Input } from '../ui/input';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../ui/button';
import Logo from '../general/Logo';
import { Link } from 'react-router';
import useForgotPassword from '@/hooks/api/useForgotPassword';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address')
});

const ForgotPassword = () => {
  const { mutate: requestReset, isPending, isSuccess } = useForgotPassword();
  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ''
    }
  });

  function onSubmit(data: z.infer<typeof forgotPasswordSchema>) {
    requestReset({ data });
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col p-10 gap-4 max-w-md w-full">
          <Logo />
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-3xl font-bold">Forgot Password</h1>
            <p className="text-secondary text-center">
              Enter your email and we will send you a reset link.
            </p>
          </div>
          {isSuccess ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <p>
                If an account exists for <strong>{form.getValues('email')}</strong>, we sent a link
                to reset your password. The link expires in 1 hour.
              </p>
              <Link to="/login" className="text-brand">
                Back to login
              </Link>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FieldGroup>
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
                      <Input
                        {...field}
                        id="forgot-email"
                        aria-invalid={fieldState.invalid}
                        placeholder="Enter your email address"
                        type="email"
                        autoComplete="email"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? 'Sending...' : 'Send Reset Link'}
                </Button>
                <div className="flex items-center justify-center gap-2 text-secondary">
                  <p>Remembered your password?</p>
                  <Link to="/login" className="text-brand">
                    Login
                  </Link>
                </div>
              </FieldGroup>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
