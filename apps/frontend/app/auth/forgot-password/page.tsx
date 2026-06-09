'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/features/auth/validation/auth-schema';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Mail, ArrowLeft } from 'lucide-react';
import { useState, useCallback } from 'react';

export default function ForgotPasswordPage() {
  const { forgotPassword, isForgotPasswordLoading, forgotPasswordError, forgotPasswordData } = useAuth();
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = useCallback(
    async (data: ForgotPasswordInput) => {
      try {
        await forgotPassword(data);
        setIsSuccess(true);
      } catch {
        // error handled via forgotPasswordError
      }
    },
    [forgotPassword]
  );

  const errorMessage =
    forgotPasswordError &&
    ((forgotPasswordError as any)?.message || 'Failed to send reset email. Please try again.');

  if (isSuccess) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900">
              <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
            Check your email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            If an account with that email exists, we have sent a password reset link to{' '}
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {form.getValues('email')}
            </span>
          </p>
        </CardHeader>
        <CardContent className="text-center">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Forgot password?
        </h2>
        <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          No worries. Enter your email and we&apos;ll send you a reset link.
        </p>
      </CardHeader>

      <CardContent>
        {errorMessage && (
          <Alert variant="error" className="mb-6">
            {typeof errorMessage === 'string' ? errorMessage : 'Failed to send reset email.'}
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

          <Button type="submit" className="w-full" isLoading={isForgotPasswordLoading}>
            {!isForgotPasswordLoading && <Mail className="mr-2 h-4 w-4" />}
            Send reset link
          </Button>
        </form>
      </CardContent>

      <CardFooter>
        <p className="w-full text-center text-sm text-gray-500 dark:text-gray-400">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1 font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
