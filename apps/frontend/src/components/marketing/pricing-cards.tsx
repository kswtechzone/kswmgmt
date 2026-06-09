'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Starter',
    price: '$29',
    period: '/month',
    description: 'Perfect for small warehouses just getting started.',
    features: [
      { name: 'Up to 1,000 SKUs', included: true },
      { name: '3 warehouse locations', included: true },
      { name: 'Basic reporting', included: true },
      { name: 'Barcode scanning', included: true },
      { name: 'Email support', included: true },
      { name: 'API access', included: false },
      { name: 'Advanced analytics', included: false },
      { name: 'Custom integrations', included: false },
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Professional',
    price: '$79',
    period: '/month',
    description: 'Ideal for growing businesses with multiple locations.',
    features: [
      { name: 'Up to 10,000 SKUs', included: true },
      { name: '10 warehouse locations', included: true },
      { name: 'Advanced reporting', included: true },
      { name: 'Barcode & RFID scanning', included: true },
      { name: 'Priority email & chat', included: true },
      { name: 'API access', included: true },
      { name: 'Advanced analytics', included: true },
      { name: 'Custom integrations', included: false },
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '$199',
    period: '/month',
    description: 'For large organizations with complex requirements.',
    features: [
      { name: 'Unlimited SKUs', included: true },
      { name: 'Unlimited locations', included: true },
      { name: 'Custom reporting', included: true },
      { name: 'Barcode & RFID scanning', included: true },
      { name: '24/7 phone & email support', included: true },
      { name: 'API access', included: true },
      { name: 'Advanced analytics', included: true },
      { name: 'Custom integrations', included: true },
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

export function PricingCards() {
  return (
    <section className="section-padding bg-gray-50 dark:bg-gray-950">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Simple, Transparent{' '}
            <span className="gradient-text">Pricing</span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Choose the plan that fits your needs. No hidden fees, no surprises.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                'relative flex flex-col rounded-2xl border bg-white p-8 shadow-sm transition-shadow hover:shadow-lg dark:bg-gray-900 dark:border-gray-800',
                plan.popular && 'border-brand-500 ring-2 ring-brand-500 dark:border-brand-400 dark:ring-brand-400'
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="default" className="bg-brand-600 text-white dark:bg-brand-500">
                    Most Popular
                  </Badge>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{plan.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                <span className="text-gray-500 dark:text-gray-400">{plan.period}</span>
              </div>

              <Button
                variant={plan.popular ? 'primary' : 'outline'}
                className="mb-8 w-full"
                asChild
              >
                <Link href={plan.name === 'Enterprise' ? '/marketing/contact' : '/auth/register'}>
                  {plan.cta}
                </Link>
              </Button>

              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature.name} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-300 dark:text-gray-600" />
                    )}
                    <span
                      className={cn(
                        'text-sm',
                        feature.included
                          ? 'text-gray-700 dark:text-gray-300'
                          : 'text-gray-400 dark:text-gray-500'
                      )}
                    >
                      {feature.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
