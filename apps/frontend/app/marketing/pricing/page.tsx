import type { Metadata } from 'next';
import { PricingCards } from '@/components/marketing/pricing-cards';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Minus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Simple, transparent pricing for KSWMS warehouse management system.',
};

const comparisonFeatures = [
  { name: 'SKU Limit', starter: '1,000', pro: '10,000', enterprise: 'Unlimited' },
  { name: 'Warehouse Locations', starter: '3', pro: '10', enterprise: 'Unlimited' },
  { name: 'User Accounts', starter: '5', pro: '25', enterprise: 'Unlimited' },
  { name: 'Basic Reporting', starter: true, pro: true, enterprise: true },
  { name: 'Advanced Reporting', starter: false, pro: true, enterprise: true },
  { name: 'Barcode Scanning', starter: true, pro: true, enterprise: true },
  { name: 'RFID Support', starter: false, pro: true, enterprise: true },
  { name: 'API Access', starter: false, pro: true, enterprise: true },
  { name: 'Custom Integrations', starter: false, pro: false, enterprise: true },
  { name: 'Email Support', starter: true, pro: true, enterprise: true },
  { name: 'Chat Support', starter: false, pro: true, enterprise: true },
  { name: 'Phone Support', starter: false, pro: false, enterprise: true },
  { name: 'Dedicated Account Manager', starter: false, pro: false, enterprise: true },
  { name: 'SSO / SAML', starter: false, pro: true, enterprise: true },
  { name: 'Custom Contracts', starter: false, pro: false, enterprise: true },
  { name: 'SLA Guarantee', starter: false, pro: '99.9%', enterprise: '99.99%' },
];

function ComparisonCheck({ value }: { value: boolean | string }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check className="mx-auto h-5 w-5 text-green-500" />
    ) : (
      <Minus className="mx-auto h-5 w-5 text-gray-300 dark:text-gray-600" />
    );
  }
  return <span className="text-sm font-medium text-gray-900 dark:text-white">{value}</span>;
}

export default function PricingPage() {
  return (
    <>
      <PricingCards />

      <section className="section-padding bg-white dark:bg-gray-900">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Compare Plans in{' '}
              <span className="gradient-text">Detail</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Find the perfect plan for your business needs.
            </p>
          </div>

          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="pb-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Feature</th>
                  <th className="pb-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
                    Starter
                  </th>
                  <th className="pb-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
                    Professional <Badge className="ml-1">Popular</Badge>
                  </th>
                  <th className="pb-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
                    Enterprise
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((feature, index) => (
                  <tr
                    key={feature.name}
                    className={`border-b border-gray-100 dark:border-gray-800 ${
                      index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-950/50' : ''
                    }`}
                  >
                    <td className="py-4 pr-4 text-sm text-gray-700 dark:text-gray-300">
                      {feature.name}
                    </td>
                    <td className="py-4 text-center">
                      <ComparisonCheck value={feature.starter} />
                    </td>
                    <td className="py-4 text-center">
                      <ComparisonCheck value={feature.pro} />
                    </td>
                    <td className="py-4 text-center">
                      <ComparisonCheck value={feature.enterprise} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
