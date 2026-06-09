'use client';

import { cn } from '@/lib/utils';

const sizes = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-8 w-8 border-3',
  xl: 'h-12 w-12 border-4',
};

interface SpinnerProps {
  size?: keyof typeof sizes;
  className?: string;
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-gray-300 border-t-brand-600 dark:border-gray-600 dark:border-t-brand-400',
        sizes[size],
        className
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

export function PageSpinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex min-h-[400px] items-center justify-center', className)}>
      <Spinner size="xl" />
    </div>
  );
}
