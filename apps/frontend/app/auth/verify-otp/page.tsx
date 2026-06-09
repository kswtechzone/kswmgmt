'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { verifyOtpSchema, type VerifyOtpInput } from '@/features/auth/validation/auth-schema';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/alert';
import { ShieldCheck } from 'lucide-react';
import { useState, useCallback, useEffect, useRef } from 'react';

const RESEND_COOLDOWN = 60;

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId') || '';
  const email = searchParams.get('email') || '';
  const { verifyOtp, isVerifyOtpLoading, verifyOtpError } = useAuth();
  const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(''));
  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const form = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { code: '' },
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!canResend && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [canResend, resendTimer]);

  const handleOtpChange = useCallback(
    (index: number, value: string) => {
      if (!/^\d*$/.test(value)) return;
      const newOtp = [...otpValues];
      newOtp[index] = value.slice(-1);
      setOtpValues(newOtp);
      form.setValue('code', newOtp.join(''), { shouldValidate: true });

      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otpValues, form]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [otpValues]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
      if (!pasted) return;
      const newOtp = pasted.split('').concat(Array(6 - pasted.length).fill(''));
      setOtpValues(newOtp);
      form.setValue('code', pasted, { shouldValidate: true });
      const nextEmpty = pasted.length;
      if (nextEmpty < 6) {
        inputRefs.current[nextEmpty]?.focus();
      } else {
        inputRefs.current[5]?.focus();
      }
    },
    [form]
  );

  const onSubmit = useCallback(
    async (data: VerifyOtpInput) => {
      try {
        await verifyOtp({ ...data, userId });
        router.push('/dashboard/dashboard');
      } catch {
        // error handled via verifyOtpError
      }
    },
    [verifyOtp, userId, router]
  );

  const handleResend = useCallback(() => {
    setCanResend(false);
    setResendTimer(RESEND_COOLDOWN);
  }, []);

  const errorMessage =
    verifyOtpError && ((verifyOtpError as any)?.message || 'Invalid verification code.');

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-center mb-4">
          <div className="rounded-full bg-brand-100 p-3 dark:bg-brand-900">
            <ShieldCheck className="h-8 w-8 text-brand-600 dark:text-brand-400" />
          </div>
        </div>
        <h2 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Verify your email
        </h2>
        <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          We sent a verification code to
        </p>
        <p className="text-center text-sm font-medium text-gray-700 dark:text-gray-300">
          {email || 'your email'}
        </p>
      </CardHeader>

      <CardContent>
        {errorMessage && (
          <Alert variant="error" className="mb-6">
            {typeof errorMessage === 'string' ? errorMessage : 'Invalid verification code.'}
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="mb-3 block text-center text-sm font-medium text-gray-700 dark:text-gray-300">
              Enter verification code
            </label>
            <div className="flex items-center justify-center gap-2">
              {otpValues.map((value, index) => (
                <input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el; }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={value}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className="h-12 w-10 rounded-lg border border-gray-300 text-center text-lg font-semibold text-gray-900 transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-brand-400 sm:h-14 sm:w-12"
                />
              ))}
            </div>
            {form.formState.errors.code && (
              <p className="mt-2 text-center text-sm text-red-500">
                {form.formState.errors.code.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" isLoading={isVerifyOtpLoading}>
            Verify email
          </Button>

          <div className="text-center">
            {canResend ? (
              <button
                type="button"
                onClick={handleResend}
                className="text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
              >
                Resend code
              </button>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Resend code in {resendTimer}s
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
