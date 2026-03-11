'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAppStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import {
  Building2,
  Truck,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Plus,
  ArrowRight,
  RefreshCw,
  CheckCircle,
  Clock,
  Package,
  FileText,
  Star,
} from 'lucide-react';
import { format } from 'date-fns';

interface VendorStats {
  totalTrips: number;
  activeTrips: number;
  completedTrips: number;
  fleetSize: number;
  driverCount: number;
  totalEarnings: number;
  pendingSettlements: number;
}

interface Trip {
  id: string;
  tripNumber: string;
  status: string;
  originLocation?: string;
  destinationLocation?: string;
  plannedStartTime?: string;
  plannedDistance?: number;
  rate?: number;
  driver?: {
    firstName: string;
    lastName: string;
  };
  vehicle?: {
    registrationNo: string;
  };
}

export function VendorDashboard() {
  const router = useRouter();
  const { user } = useAppStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [activeTrips, setActiveTrips] = useState<Trip[]>([]);
  const [recentTrips, setRecentTrips] = useState<Trip[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch vendor data and trips
      const [tripsRes] = await Promise.all([
        fetch('/api/trips?limit=10&sortBy=plannedStartTime&sortOrder=desc', {
          credentials: 'include',
        }),
      ]);

      if (tripsRes.ok) {
        const tripsData = await tripsRes.json();
        const allTrips = Array.isArray(tripsData.data) ? tripsData.data : [];
        
        // Calculate stats from trips
        const active = allTrips.filter((t: Trip) => 
          ['PLANNED', 'DISPATCHED', 'EN_ROUTE_TO_PICKUP', 'AT_PICKUP', 'LOADING', 'IN_TRANSIT', 'AT_DELIVERY', 'UNLOADING'].includes(t.status)
        );
        const completed = allTrips.filter((t: Trip) => t.status === 'COMPLETED');
        
        setActiveTrips(active.slice(0, 5));
        setRecentTrips(allTrips.slice(0, 5));
        
        setStats({
          totalTrips: allTrips.length,
          activeTrips: active.length,
          completedTrips: completed.length,
          fleetSize: 0, // Would need fleet API
          driverCount: 0, // Would need drivers API
          totalEarnings: completed.reduce((sum: number, t: Trip) => sum + (t.rate || 0), 0),
          pendingSettlements: 0,
        });
      }
    } catch (err) {
      console.error('Error fetching vendor data:', err);
      setError('Failed to load dashboard data');
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      'PLANNED': 'secondary',
      'IN_TRANSIT': 'default',
      'COMPLETED': 'outline',
    };
    return colors[status] || 'secondary';
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendor Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your fleet, drivers, and trips
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/marketplace">
              <Package className="mr-2 h-4 w-4" />
              Load Board
            </Link>
          </Button>
          <Button asChild>
            <Link href="/fleet">
              <Truck className="mr-2 h-4 w-4" />
              Manage Fleet
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Trips</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeTrips || 0}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed Trips</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completedTrips || 0}</div>
            <p className="text-xs text-muted-foreground">Total completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.totalEarnings?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">This period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Fleet Size</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.fleetSize || 0}</div>
            <p className="text-xs text-muted-foreground">Active vehicles</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Trips */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Active Trips</CardTitle>
            <CardDescription>Your current trips in progress</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/trips">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {activeTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Truck className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No active trips</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeTrips.map((trip) => (
                <div key={trip.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{trip.tripNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {trip.originLocation} → {trip.destinationLocation}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={getStatusBadge(trip.status)}>{trip.status}</Badge>
                    <p className="text-sm text-muted-foreground mt-1">
                      ${trip.rate?.toLocaleString() || '--'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => router.push('/marketplace')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Load Board
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Browse and bid on available loads</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => router.push('/fleet')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              My Fleet
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Manage your vehicles</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => router.push('/billing')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Settlements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">View payment history</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <div className="grid gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="pt-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-7 w-12" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default VendorDashboard;
