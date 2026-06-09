import type { Metadata } from 'next';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Box, BarChart3, ScanLine, Truck, Shield, Zap, Warehouse, PackageCheck, Route, Users, ClipboardCheck, TrendingUp } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Features',
  description: 'Explore the powerful features of KSWMS warehouse management system.',
};

const detailedFeatures = [
  {
    icon: Box,
    title: 'Inventory Management',
    description: 'Real-time tracking of stock levels across multiple warehouses. Support for batch tracking, serial numbers, and expiration dates.',
    details: [
      'Multi-location inventory tracking',
      'Batch and serial number tracking',
      'Cycle counting and physical inventory',
      'Low stock alerts and reorder points',
      'Inventory valuation (FIFO, LIFO, Average)',
    ],
  },
  {
    icon: Warehouse,
    title: 'Warehouse Organization',
    description: 'Flexible location management with zone, aisle, rack, and bin level tracking.',
    details: [
      'Customizable location hierarchies',
      'Zone-based picking and putaway',
      'Dynamic slotting optimization',
      'Cross-docking support',
      'Returns management',
    ],
  },
  {
    icon: ScanLine,
    title: 'Scanning & Automation',
    description: 'Barcode and RFID scanning for fast, accurate data capture throughout the warehouse.',
    details: [
      'Barcode generation and printing',
      'Mobile scanner support',
      'RFID tag integration',
      'Voice picking capability',
      'Automated data capture',
    ],
  },
  {
    icon: PackageCheck,
    title: 'Order Fulfillment',
    description: 'End-to-end order processing from receipt to shipping with optimized workflows.',
    details: [
      'Wave picking and batch picking',
      'Automated packing validation',
      'Shipping label generation',
      'Carrier rate shopping',
      'Order status tracking',
    ],
  },
  {
    icon: Route,
    title: 'Putaway & Replenishment',
    description: 'Intelligent putaway strategies and automated replenishment to optimize storage.',
    details: [
      'Directed putaway strategies',
      'Dynamic replenishment rules',
      'ABC analysis for slotting',
      'Bulk-to-pickface replenishment',
      'Storage utilization analytics',
    ],
  },
  {
    icon: BarChart3,
    title: 'Analytics & Insights',
    description: 'Comprehensive dashboards and reports for data-driven decision making.',
    details: [
      'Real-time operational dashboards',
      'Custom report builder',
      'KPI tracking (accuracy, throughput, productivity)',
      'Trend analysis and forecasting',
      'Export to PDF, Excel, CSV',
    ],
  },
  {
    icon: Users,
    title: 'User Management',
    description: 'Role-based access control with granular permissions for your team.',
    details: [
      'Role-based access control (RBAC)',
      'Team and group management',
      'Activity audit logs',
      'Login history tracking',
      'Single Sign-On (SSO) support',
    ],
  },
  {
    icon: ClipboardCheck,
    title: 'Quality Control',
    description: 'Built-in quality checks at every stage of warehouse operations.',
    details: [
      'Receiving inspection workflows',
      'Pick verification',
      'Packing quality checks',
      'Hold and quarantine management',
      'Non-conformance tracking',
    ],
  },
  {
    icon: TrendingUp,
    title: 'Integrations & API',
    description: 'Seamless connectivity with your existing business systems.',
    details: [
      'RESTful API',
      'EDI support',
      'ERP integrations (SAP, Oracle, NetSuite)',
      'E-commerce platform connectors',
      'Carrier integration (UPS, FedEx, DHL)',
    ],
  },
  {
    icon: Shield,
    title: 'Security & Compliance',
    description: 'Enterprise-grade security to protect your data and ensure compliance.',
    details: [
      'Data encryption at rest and in transit',
      'SOC 2 compliant infrastructure',
      'GDPR compliant',
      'Automated backups',
      'Disaster recovery',
    ],
  },
  {
    icon: Truck,
    title: 'Shipping & Logistics',
    description: 'Streamlined shipping workflows with multi-carrier support.',
    details: [
      'Multi-carrier rate comparison',
      'Automated shipping rules',
      'Tracking number generation',
      'Delivery confirmation',
      'Returns and reverse logistics',
    ],
  },
  {
    icon: Zap,
    title: 'Real-Time Sync',
    description: 'Instant data synchronization across all devices and locations.',
    details: [
      'Real-time inventory updates',
      'Multi-device synchronization',
      'Offline mode support',
      'Event-driven notifications',
      'Webhook integrations',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            Powerful Features for{' '}
            <span className="gradient-text">Modern Warehouses</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Everything you need to manage your warehouse efficiently, from inventory tracking to advanced analytics.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {detailedFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="group transition-all duration-300 hover:shadow-lg">
                <CardHeader>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-gray-600 dark:text-gray-400">{feature.description}</p>
                  <ul className="space-y-1.5">
                    {feature.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
