'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { User, Phone, Star, Truck, Plus, Eye } from 'lucide-react';

const mockDrivers = [
  { id: '1', name: 'David Driver', email: 'driver@demo.com', phone: '+1 555-0400', status: 'ACTIVE', rating: 4.9, totalTrips: 125, vendor: 'Swift Logistics Inc' },
  { id: '2', name: 'Maria Garcia', email: 'maria@swiftlogistics.com', phone: '+1 555-0402', status: 'ACTIVE', rating: 4.8, totalTrips: 98, vendor: 'Swift Logistics Inc' },
  { id: '3', name: 'John Smith', email: 'john@fasttrack.com', phone: '+1 555-0403', status: 'ON_TRIP', rating: 4.7, totalTrips: 76, vendor: 'FastTrack Transport' },
];

export default function DriversPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && !['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'VENDOR', 'OPERATIONS'].includes(userRole)) {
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

  if (!isAuthenticated || (userRole && !['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'VENDOR', 'OPERATIONS'].includes(userRole))) {
    return null;
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'ACTIVE': 'bg-green-500',
      'ON_TRIP': 'bg-yellow-500',
      'OFF_DUTY': 'bg-gray-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Driver Management</h1>
            <p className="text-muted-foreground">Manage your drivers and their assignments</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Driver
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Drivers</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockDrivers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <div className="h-3 w-3 rounded-full bg-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockDrivers.filter(d => d.status === 'ACTIVE').length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">On Trip</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockDrivers.filter(d => d.status === 'ON_TRIP').length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
              <Star className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4.8</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Drivers List</CardTitle>
            <CardDescription>All registered drivers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockDrivers.map((driver) => (
                <div key={driver.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${getStatusColor(driver.status)}`} />
                    <div>
                      <p className="font-medium">{driver.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {driver.phone}
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="font-medium">{driver.rating}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{driver.totalTrips} trips</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{driver.vendor}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={driver.status === 'ACTIVE' ? 'default' : 'secondary'}>
                      {driver.status}
                    </Badge>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
