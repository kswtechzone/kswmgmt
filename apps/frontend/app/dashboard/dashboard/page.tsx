'use client';

import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import {
  Users,
  DollarSign,
  Package,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Bell,
  Plus,
} from 'lucide-react';
import Link from 'next/link';

const stats = [
  {
    label: 'Total Users',
    value: '2,847',
    change: '+12.5%',
    trend: 'up',
    icon: Users,
    color: 'bg-blue-500',
  },
  {
    label: 'Revenue',
    value: '$48,290',
    change: '+8.2%',
    trend: 'up',
    icon: DollarSign,
    color: 'bg-green-500',
  },
  {
    label: 'Orders',
    value: '1,423',
    change: '-3.1%',
    trend: 'down',
    icon: Package,
    color: 'bg-orange-500',
  },
  {
    label: 'Growth',
    value: '23.6%',
    change: '+2.4%',
    trend: 'up',
    icon: TrendingUp,
    color: 'bg-purple-500',
  },
];

const recentActivity = [
  { action: 'New user registered', user: 'Sarah Johnson', time: '2 minutes ago' },
  { action: 'Order #1234 completed', user: 'Mike Chen', time: '15 minutes ago' },
  { action: 'Inventory restocked', user: 'Alex Rivera', time: '1 hour ago' },
  { action: 'Payment received', user: 'Emily Watson', time: '2 hours ago' },
  { action: 'New warehouse added', user: 'Admin', time: '3 hours ago' },
];

const quickActions = [
  { label: 'Add User', icon: Plus, href: '/dashboard/users' },
  { label: 'New Order', icon: Package, href: '/dashboard/orders' },
  { label: 'Notifications', icon: Bell, href: '/dashboard/notifications' },
];

export default function DashboardHomePage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Here&apos;s what&apos;s happening with your warehouse today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Clock className="mr-2 h-4 w-4" />
            View Reports
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Item
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className={cn('rounded-lg p-2.5', stat.color, 'bg-opacity-10')}>
                    <Icon className={cn('h-5 w-5', stat.color.replace('bg-', 'text-'))} />
                  </div>
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <span
                    className={cn(
                      'text-sm font-medium',
                      stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {stat.change}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Activity
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-gray-800"
                >
                  <Avatar fallback={activity.user} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{activity.user}</p>
                  </div>
                  <span className="shrink-0 text-xs text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Quick Actions
            </h3>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.label} href={action.href}>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <Icon className="mr-2 h-4 w-4" />
                    {action.label}
                  </Button>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
