'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { resetPasswordSchema, type ResetPasswordInput } from '@/features/auth/validation/auth-schema';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useState, useCallback } from 'react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const { resetPassword, isResetPasswordLoading, resetPasswordError, resetPasswordData } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = useCallback(
    async (data: ResetPasswordInput) => {
      try {
        await resetPassword(data);
      } catch {
        // error handled via resetPasswordError
      }
    },
    [resetPassword]
  );

  const errorMessage =
    resetPasswordError && ((resetPasswordError as any)?.message || 'Failed to reset password.');

  const isSuccess = resetPasswordData && !resetPasswordError;

  if (isSuccess) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900">
              <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
            Password reset successful
          </h2>
          <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
            Your password has been updated successfully.
          </p>
        </CardHeader>
        <CardContent>
          <Link href="/auth/login">
            <Button className="w-full">
              <Lock className="mr-2 h-4 w-4" />
              Sign in with new password
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Set new password
        </h2>
        <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          Must be at least 8 characters with uppercase, lowercase, and a number.
        </p>
      </CardHeader>

      <CardContent>
        {errorMessage && (
          <Alert variant="error" className="mb-6">
            {typeof errorMessage === 'string' ? errorMessage : 'Failed to reset password.'}
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <input type="hidden" {...form.register('token')} />

          <div className="relative">
            <Input
              id="password"
              label="New password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter new password"
              autoComplete="new-password"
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

          <div className="relative">
            <Input
              id="confirmPassword"
              label="Confirm new password"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Repeat new password"
              autoComplete="new-password"
              error={form.formState.errors.confirmPassword?.message}
              {...form.register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Button type="submit" className="w-full" isLoading={isResetPasswordLoading}>
            {!isResetPasswordLoading && <Lock className="mr-2 h-4 w-4" />}
            Reset password
          </Button>
        </form>
      </CardContent>

      <CardFooter>
        <p className="w-full text-center text-sm text-gray-500 dark:text-gray-400">
          <Link
            href="/auth/login"
            className="font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            Back to sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
