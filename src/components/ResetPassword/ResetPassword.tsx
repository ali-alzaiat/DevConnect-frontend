import { Controller, useForm } from 'react-hook-form';
import { FieldGroup, Field, FieldLabel, FieldError } from '../ui/field';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import PasswordInput from '../general/PasswordInput';
import { Button } from '../ui/button';
import AuthLayout from '../general/AuthLayout';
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
    <AuthLayout
      title="Choose a new password"
      description="Use at least 8 characters with upper and lower case letters, a number and a symbol."
      footer={
        <>
          Remembered it?{' '}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            Back to sign in
          </Link>
        </>
      }
    >
      {!token ? (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <p>This password reset link is invalid. Request a new one to continue.</p>
          <Link
            to="/forgot-password"
            className="font-medium text-foreground underline underline-offset-4"
          >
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
                  <FieldLabel htmlFor="reset-password">New password</FieldLabel>
                  <PasswordInput
                    {...field}
                    id="reset-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="New password"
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
                  <FieldLabel htmlFor="reset-confirm-password">Confirm new password</FieldLabel>
                  <PasswordInput
                    {...field}
                    id="reset-confirm-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Type it again"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Saving...' : 'Save new password'}
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
