'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white pb-20 pt-16 dark:from-gray-950 dark:to-gray-900 sm:pb-24 sm:pt-20 lg:pb-32 lg:pt-28">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-brand-400/10 blur-3xl dark:bg-brand-600/10" />
        <div className="absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-secondary-400/10 blur-3xl dark:bg-secondary-600/10" />
      </div>

      <div className="container-page">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300">
            <Sparkles className="h-4 w-4" />
            Intelligent Warehouse Management
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl lg:text-7xl">
            Streamline Your
            <span className="gradient-text"> Warehouse Operations</span>
            <br />
            with KSWMS
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400 sm:text-xl">
            From inventory tracking to order fulfillment, KSWMS provides real-time visibility and
            control over your entire warehouse. Reduce costs, eliminate errors, and scale with confidence.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/auth/register">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/marketing/features">Explore Features</Link>
            </Button>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-500 dark:text-gray-500">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-brand-400 to-secondary-500 dark:border-gray-900"
                  />
                ))}
              </div>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                Trusted by 500+ teams
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
