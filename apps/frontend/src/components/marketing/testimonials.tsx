'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const testimonials = [
  {
    content:
      'KSWMS transformed our warehouse operations. We reduced picking errors by 95% and cut fulfillment time in half. The real-time inventory visibility is a game-changer.',
    author: 'Sarah Chen',
    role: 'Operations Director',
    company: 'TechLogistics Inc.',
    rating: 5,
  },
  {
    content:
      'The multi-tenant architecture made it easy to deploy across all our regional warehouses. The reporting tools give us insights we never had before.',
    author: 'Marcus Johnson',
    role: 'VP of Supply Chain',
    company: 'GlobalShip Co.',
    rating: 5,
  },
  {
    content:
      'We evaluated a dozen WMS solutions before choosing KSWMS. The combination of features, pricing, and ease of use is unmatched. Highly recommend for growing businesses.',
    author: 'Emily Rodriguez',
    role: 'CEO',
    company: 'SwiftOrder',
    rating: 5,
  },
  {
    content:
      'The API-first approach allowed us to integrate KSWMS with our existing ERP seamlessly. The support team was incredibly helpful throughout the migration process.',
    author: 'David Park',
    role: 'CTO',
    company: 'OmniWare LLC',
    rating: 5,
  },
];

export function Testimonials() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c === 0 ? testimonials.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === testimonials.length - 1 ? 0 : c + 1));

  const t = testimonials[current];

  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Trusted by{' '}
            <span className="gradient-text">Industry Leaders</span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            See what our customers have to say about their experience with KSWMS.
          </p>
        </div>

        <div className="relative mx-auto mt-16 max-w-3xl">
          <div className="glass-card rounded-2xl p-8 sm:p-10">
            <div className="mb-6 flex gap-1">
              {Array.from({ length: t.rating }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>

            <blockquote className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 sm:text-xl">
              &ldquo;{t.content}&rdquo;
            </blockquote>

            <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
              <div className="font-semibold text-gray-900 dark:text-white">{t.author}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {t.role}, {t.company}
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              onClick={prev}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-brand-500 hover:text-brand-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-brand-400 dark:hover:text-brand-400"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={cn(
                    'h-2 w-2 rounded-full transition-all',
                    i === current
                      ? 'w-6 bg-brand-600 dark:bg-brand-400'
                      : 'bg-gray-300 dark:bg-gray-700'
                  )}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition-colors hover:border-brand-500 hover:text-brand-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-brand-400 dark:hover:text-brand-400"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
