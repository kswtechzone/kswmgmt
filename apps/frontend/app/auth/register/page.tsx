'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { registerSchema, type RegisterInput } from '@/features/auth/validation/auth-schema';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';

function PasswordStrength({ password }: { password: string }) {
  const strength = useMemo(() => {
    if (!password) return { label: '', color: 'bg-gray-200', width: '0%' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const map: Record<number, { label: string; color: string; width: string }> = {
      1: { label: 'Weak', color: 'bg-red-500', width: '20%' },
      2: { label: 'Fair', color: 'bg-orange-500', width: '40%' },
      3: { label: 'Good', color: 'bg-yellow-500', width: '60%' },
      4: { label: 'Strong', color: 'bg-lime-500', width: '80%' },
      5: { label: 'Very strong', color: 'bg-green-500', width: '100%' },
    };
    return map[score] || { label: '', color: 'bg-gray-200', width: '0%' };
  }, [password]);

  if (!password) return null;

  return (
    <div className="mt-1 space-y-1">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div
          className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
          style={{ width: strength.width }}
        />
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Password strength: {strength.label}
      </p>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isRegisterLoading, registerError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const watchedPassword = form.watch('password');

  const onSubmit = useCallback(
    async (data: RegisterInput) => {
      try {
        await registerUser(data);
        router.push('/auth/login?registered=true');
      } catch {
        // error handled via registerError
      }
    },
    [registerUser, router]
  );

  const errorMessage =
    registerError && ((registerError as any)?.message || 'Registration failed. Please try again.');

  return (
    <Card>
      <CardHeader>
        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Create an account
        </h2>
        <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          Fill in the details below to get started
        </p>
      </CardHeader>

      <CardContent>
        {errorMessage && (
          <Alert variant="error" className="mb-6">
            {typeof errorMessage === 'string' ? errorMessage : 'Registration failed. Please try again.'}
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="name"
            label="Full name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            error={form.formState.errors.name?.message}
            {...form.register('name')}
          />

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
              placeholder="Create a strong password"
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
            <PasswordStrength password={watchedPassword} />
          </div>

          <div className="relative">
            <Input
              id="confirmPassword"
              label="Confirm password"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Repeat your password"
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

          <Button type="submit" className="w-full" isLoading={isRegisterLoading}>
            {!isRegisterLoading && <UserPlus className="mr-2 h-4 w-4" />}
            Create account
          </Button>
        </form>
      </CardContent>

      <CardFooter>
        <p className="w-full text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link
            href="/auth/login"
            className="font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
