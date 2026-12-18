import { Controller, useForm } from 'react-hook-form';
import { FieldGroup, Field, FieldLabel, FieldError } from '../ui/field';
import { Input } from '../ui/input';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../ui/button';
import AuthLayout from '../general/AuthLayout';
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
    <AuthLayout
      title="Reset your password"
      description="Enter the email you signed up with and we will send you a link to choose a new password."
      footer={
        <>
          Remembered it?{' '}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            Back to sign in
          </Link>
        </>
      }
    >
      {isSuccess ? (
        <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <p>
            If an account exists for <strong>{form.getValues('email')}</strong>, we sent a link to
            reset your password. The link expires in 1 hour.
          </p>
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            Back to sign in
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
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Sending...' : 'Send reset link'}
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
