'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Package,
  Truck,
  DollarSign,
  Car,
  TrendingUp,
  TrendingDown,
  Store,
  AlertTriangle,
} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  trend?: 'up' | 'down' | 'neutral';
}

function StatCard({ title, value, change, changeLabel, icon: Icon, iconColor, trend }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={cn('p-2 rounded-lg', iconColor || 'bg-primary/10')}>
          <Icon className={cn('h-4 w-4', iconColor?.replace('bg-', 'text-').replace('/10', ''))} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            {trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
            {trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
            <span
              className={cn(
                'text-xs font-medium',
                trend === 'up' && 'text-green-600',
                trend === 'down' && 'text-red-600',
                trend === 'neutral' && 'text-muted-foreground'
              )}
            >
              {change > 0 ? '+' : ''}{change}%
            </span>
            {changeLabel && (
              <span className="text-xs text-muted-foreground">{changeLabel}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatsCards() {
  const stats = [
    {
      title: 'Total Shipments',
      value: '2,847',
      change: 12.5,
      changeLabel: 'vs last month',
      icon: Package,
      iconColor: 'bg-blue-100',
      trend: 'up' as const,
    },
    {
      title: 'Active Trips',
      value: '156',
      change: 8.2,
      changeLabel: 'vs last week',
      icon: Truck,
      iconColor: 'bg-green-100',
      trend: 'up' as const,
    },
    {
      title: 'Total Revenue',
      value: '$1.24M',
      change: 23.1,
      changeLabel: 'vs last month',
      icon: DollarSign,
      iconColor: 'bg-amber-100',
      trend: 'up' as const,
    },
    {
      title: 'Active Vehicles',
      value: '89',
      change: -2.3,
      changeLabel: 'vs last week',
      icon: Car,
      iconColor: 'bg-purple-100',
      trend: 'down' as const,
    },
    {
      title: 'Pending Bids',
      value: '45',
      change: 15.8,
      changeLabel: 'new today',
      icon: Store,
      iconColor: 'bg-cyan-100',
      trend: 'up' as const,
    },
    {
      title: 'Open Alerts',
      value: '12',
      change: -8.5,
      changeLabel: 'vs yesterday',
      icon: AlertTriangle,
      iconColor: 'bg-red-100',
      trend: 'down' as const,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
