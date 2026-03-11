'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Radio, Truck, Package, MapPin } from 'lucide-react';

const activeDispatches = [
  { id: '1', tripNumber: 'TRP-001', driver: 'David Driver', vehicle: 'ABC-1234', status: 'IN_TRANSIT', origin: 'Los Angeles, CA', destination: 'New York, NY' },
  { id: '2', tripNumber: 'TRP-002', driver: 'Maria Garcia', vehicle: 'DEF-5678', status: 'EN_ROUTE_TO_PICKUP', origin: 'Chicago, IL', destination: 'Miami, FL' },
  { id: '3', tripNumber: 'TRP-003', driver: 'John Smith', vehicle: 'GHI-9012', status: 'AT_PICKUP', origin: 'Seattle, WA', destination: 'Denver, CO' },
];

export default function DispatchPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && !['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'OPERATIONS'].includes(userRole)) {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || (userRole && !['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'OPERATIONS'].includes(userRole))) {
    return null;
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'IN_TRANSIT': 'bg-green-500',
      'EN_ROUTE_TO_PICKUP': 'bg-yellow-500',
      'AT_PICKUP': 'bg-orange-500',
      'LOADING': 'bg-blue-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dispatch Board</h1>
            <p className="text-muted-foreground">Real-time fleet dispatch operations</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Trips</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground">Currently on road</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Pickup</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">Awaiting assignment</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">In Transit</CardTitle>
              <Radio className="h-4 w-4 text-green-500 animate-pulse" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-muted-foreground">En route</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Available Drivers</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-xs text-muted-foreground">Ready for dispatch</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-5 w-5 animate-pulse text-green-500" />
              Live Dispatch Status
            </CardTitle>
            <CardDescription>Real-time tracking of all active dispatches</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeDispatches.map((dispatch) => (
                <div key={dispatch.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${getStatusColor(dispatch.status)} animate-pulse`} />
                    <div>
                      <p className="font-medium">{dispatch.tripNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {dispatch.driver} • {dispatch.vehicle}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{dispatch.origin}</p>
                    <p className="text-sm text-muted-foreground">→ {dispatch.destination}</p>
                  </div>
                  <Badge>{dispatch.status.replace(/_/g, ' ')}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
