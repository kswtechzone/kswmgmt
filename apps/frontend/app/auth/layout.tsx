import Link from 'next/link';
import { Warehouse } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-gray-50 via-white to-brand-50 dark:from-gray-950 dark:via-gray-900 dark:to-brand-950">
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2">
              <Warehouse className="h-8 w-8 text-brand-600" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">KSWMS</span>
            </Link>
          </div>
          {children}
        </div>
      </div>

      <footer className="py-4 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} KSWMS. All rights reserved.
      </footer>
    </div>
  );
}
