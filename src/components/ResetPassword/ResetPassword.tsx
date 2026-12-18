import { Controller, useForm } from 'react-hook-form';
import { FieldGroup, Field, FieldLabel, FieldError } from '../ui/field';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import PasswordInput from '../general/PasswordInput';
import { Button } from '../ui/button';
import Logo from '../general/Logo';
import { Link, useSearchParams } from 'react-router';
import useResetPassword from '@/hooks/api/useResetPassword';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(100, 'Password must be at most 100 characters.')
      .regex(/[a-z]/, 'Password must contain a lowercase letter.')
      .regex(/[A-Z]/, 'Password must contain an uppercase letter.')
      .regex(/[0-9]/, 'Password must contain a number.')
      .regex(/[^A-Za-z0-9]/, 'Password must contain a symbol.'),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword']
  });

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { mutate: resetPassword, isPending } = useResetPassword();
  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  });

  function onSubmit({ password }: z.infer<typeof resetPasswordSchema>) {
    if (!token) return;
    resetPassword({ data: { token, password } });
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col p-10 gap-4 max-w-md w-full">
          <Logo />
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-3xl font-bold">Reset Password</h1>
            <p className="text-secondary text-center">Choose a new password for your account.</p>
          </div>
          {!token ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <p>This password reset link is invalid. Request a new one to continue.</p>
              <Link to="/forgot-password" className="text-brand">
                Request a new link
              </Link>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FieldGroup>
                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="reset-password">New Password</FieldLabel>
                      <PasswordInput
                        {...field}
                        id="reset-password"
                        aria-invalid={fieldState.invalid}
                        placeholder="Enter your new password"
                        autoComplete="new-password"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Controller
                  name="confirmPassword"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="reset-confirm-password">Confirm Password</FieldLabel>
                      <PasswordInput
                        {...field}
                        id="reset-confirm-password"
                        aria-invalid={fieldState.invalid}
                        placeholder="Confirm your new password"
                        autoComplete="new-password"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? 'Resetting...' : 'Reset Password'}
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

export default ResetPassword;
