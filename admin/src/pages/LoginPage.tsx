import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { PageLoader } from '@/components/common/PageLoader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/errors';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { isAuthenticated, isInitializing, login, sessionNotice, clearSessionNotice } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMessage, setErrorMessage] = useState('');

  const origin = (
    location.state as
      | { from?: { pathname?: string; search?: string; hash?: string } }
      | null
  )?.from;
  const from = origin
    ? `${origin.pathname ?? '/'}${origin.search ?? ''}${origin.hash ?? ''}`
    : '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isInitializing) {
    return <PageLoader fullScreen label="Verifying session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage('');
    clearSessionNotice();
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, 'Unable to sign in. Please try again.'),
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-ivory px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="dark" />
          <h1 className="mt-6 font-heading text-2xl font-semibold text-brand-navy">
            Admin Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-brand-charcoal/75">
            Restricted access for authorized Huurbaken acquisition staff.
          </p>
        </div>

        <div className="rounded-lg border border-brand-border bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {sessionNotice ? <ErrorMessage message={sessionNotice} /> : null}
            {errorMessage ? <ErrorMessage message={errorMessage} /> : null}

            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="admin@huurbaken-demo.de"
                {...register('email')}
              />
              {errors.email ? (
                <p className="text-xs font-medium text-red-700">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
              />
              {errors.password ? (
                <p className="text-xs font-medium text-red-700">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? <LoadingSpinner label="Signing in..." /> : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
