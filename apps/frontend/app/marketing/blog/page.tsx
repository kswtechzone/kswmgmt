import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { formatDate, truncate } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Latest insights, tips, and updates from the KSWMS team.',
};

const blogPosts = [
  {
    slug: 'warehouse-automation-trends-2024',
    title: 'Top Warehouse Automation Trends Shaping 2024',
    excerpt: 'Discover the key trends driving warehouse automation this year, from AI-powered robotics to advanced WMS integrations.',
    date: new Date('2024-11-15'),
    readTime: '5 min read',
    category: 'Industry Trends',
    author: 'Alex Nguyen',
  },
  {
    slug: 'reducing-picking-errors',
    title: '10 Proven Strategies to Reduce Picking Errors',
    excerpt: 'Picking errors cost warehouses thousands annually. Learn how to implement systems and processes that dramatically reduce mistakes.',
    date: new Date('2024-11-01'),
    readTime: '7 min read',
    category: 'Best Practices',
    author: 'Sarah Mitchell',
  },
  {
    slug: 'wms-vs-erp-inventory-module',
    title: 'WMS vs. ERP Inventory Module: What\'s the Difference?',
    excerpt: 'Understanding when you need a dedicated WMS and how it differs from the inventory management features in your ERP system.',
    date: new Date('2024-10-20'),
    readTime: '6 min read',
    category: 'Comparison',
    author: 'James Wilson',
  },
  {
    slug: 'multi-warehouse-management',
    title: 'Managing Multiple Warehouses: A Complete Guide',
    excerpt: 'Best practices for operating and scaling a multi-warehouse operation while maintaining visibility and control.',
    date: new Date('2024-10-10'),
    readTime: '8 min read',
    category: 'Guides',
    author: 'Priya Patel',
  },
  {
    slug: 'rfid-vs-barcode',
    title: 'RFID vs. Barcode: Which Tracking Technology Is Right for You?',
    excerpt: 'A comprehensive comparison of RFID and barcode technologies to help you choose the right solution for your warehouse.',
    date: new Date('2024-09-28'),
    readTime: '6 min read',
    category: 'Technology',
    author: 'Alex Nguyen',
  },
  {
    slug: 'warehouse-kpis-to-track',
    title: '7 Essential Warehouse KPIs You Should Be Tracking',
    excerpt: 'Learn which metrics matter most for warehouse performance and how to use them to drive continuous improvement.',
    date: new Date('2024-09-15'),
    readTime: '5 min read',
    category: 'Analytics',
    author: 'Sarah Mitchell',
  },
];

export default function BlogPage() {
  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            Our <span className="gradient-text">Blog</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Insights, tips, and updates from the KSWMS team.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <Link key={post.slug} href={`/marketing/blog/${post.slug}`} className="group">
              <Card className="h-full transition-all duration-300 hover:shadow-lg">
                <div className="aspect-video w-full rounded-t-2xl bg-gradient-to-br from-brand-100 to-secondary-100 dark:from-brand-950 dark:to-secondary-950" />
                <CardHeader>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-500">
                    <Badge variant="info">{post.category}</Badge>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(post.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-gray-900 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                    {post.title}
                  </h3>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    {truncate(post.excerpt, 120)}
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-sm font-medium text-brand-600 dark:text-brand-400">
                    Read more
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
