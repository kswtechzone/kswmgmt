'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { loginSchema, type LoginInput } from '@/features/auth/validation/auth-schema';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useState, useCallback } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoginLoading, loginError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = useCallback(
    async (data: LoginInput) => {
      try {
        const result = await login(data);
        const userData = result?.data?.user ?? result?.user;
        if (userData?.requiresOtp) {
          router.push(`/auth/verify-otp?userId=${userData.id}&email=${encodeURIComponent(data.email)}`);
        } else {
          router.push(searchParams.get('redirect') || '/dashboard/dashboard');
        }
      } catch {
        // error handled via loginError
      }
    },
    [login, router, searchParams]
  );

  const errorMessage =
    loginError &&
    ((loginError as any)?.message || 'Invalid email or password. Please try again.');

  return (
    <Card>
      <CardHeader>
        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back
        </h2>
        <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          Sign in to your account to continue
        </p>
      </CardHeader>

      <CardContent>
        {errorMessage && (
          <Alert variant="error" className="mb-6">
            {typeof errorMessage === 'string' ? errorMessage : 'Invalid email or password. Please try again.'}
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <Input
            id="email"
            label="Email address"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />

          <div className="relative">
            <Input
              id="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={form.formState.errors.password?.message}
              {...form.register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-brand-600 focus:ring-brand-500 dark:border-gray-600"
                {...form.register('rememberMe')}
              />
              Remember me
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" isLoading={isLoginLoading}>
            {!isLoginLoading && <LogIn className="mr-2 h-4 w-4" />}
            Sign in
          </Button>
        </form>
      </CardContent>

      <CardFooter>
        <p className="w-full text-center text-sm text-gray-500 dark:text-gray-400">
          Don&apos;t have an account?{' '}
          <Link
            href="/auth/register"
            className="font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            Create one
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
