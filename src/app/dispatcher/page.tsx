'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { PageHeader } from '@/components/ui/page-header';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Truck, Package, Radio, Plus } from 'lucide-react';
import Link from 'next/link';

export default function DispatcherDashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login/dispatcher');
      return;
    }
    if (userRole && userRole !== 'DISPATCHER') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return <LoadingSpinner variant="page" text="Loading..." />;
  }

  if (!isAuthenticated || (userRole && userRole !== 'DISPATCHER')) {
    return null;
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <PageHeader 
          title="Dispatcher Dashboard" 
          description="Manage dispatch operations and fleet coordination"
        >
          <Button asChild size="sm">
            <Link href="/shipments/new">
              <Plus className="mr-2 h-4 w-4" />
              New Shipment
            </Link>
          </Button>
        </PageHeader>

        <StatsCards />

        <div className="grid gap-4 md:grid-cols-3">
          <Card 
            className="cursor-pointer transition-colors hover:bg-accent/50" 
            onClick={() => router.push('/trips')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5" />
                Dispatch Board
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Manage active dispatches and assignments</CardDescription>
            </CardContent>
          </Card>
          <Card 
            className="cursor-pointer transition-colors hover:bg-accent/50" 
            onClick={() => router.push('/shipments')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Shipments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>View and manage shipments</CardDescription>
            </CardContent>
          </Card>
          <Card 
            className="cursor-pointer transition-colors hover:bg-accent/50" 
            onClick={() => router.push('/fleet')}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Fleet & Drivers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Manage vehicles and drivers</CardDescription>
            </CardContent>
          </Card>
        </div>

        <AlertsPanel />
      </div>
    </MainLayout>
  );
}
