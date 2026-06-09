import { Box, BarChart3, ScanLine, Truck, Shield, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const features = [
  {
    icon: Box,
    title: 'Inventory Management',
    description:
      'Real-time tracking of stock levels, locations, and movements across multiple warehouses with barcode and RFID support.',
    color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30',
  },
  {
    icon: ScanLine,
    title: 'Barcode & RFID Scanning',
    description:
      'Fast and accurate scanning for receiving, picking, packing, and shipping. Reduce human error with automated data capture.',
    color: 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reporting',
    description:
      'Comprehensive dashboards and customizable reports on inventory turnover, order accuracy, and warehouse performance.',
    color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30',
  },
  {
    icon: Truck,
    title: 'Order Fulfillment',
    description:
      'Streamlined picking, packing, and shipping workflows. Optimize routes and reduce fulfillment times by up to 40%.',
    color: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30',
  },
  {
    icon: Shield,
    title: 'Multi-Tenant Security',
    description:
      'Enterprise-grade security with role-based access control, audit trails, and data isolation between tenants.',
    color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30',
  },
  {
    icon: Zap,
    title: 'Real-Time Sync',
    description:
      'Instant synchronization across devices and locations. All team members see the same up-to-date information.',
    color: 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30',
  },
];

export function FeaturesGrid() {
  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Everything You Need to{' '}
            <span className="gradient-text">Run Your Warehouse</span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Powerful features designed to help you manage inventory, fulfill orders, and grow your business.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                variant="bordered"
                className="group transition-all duration-300 hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-700"
              >
                <CardHeader>
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
