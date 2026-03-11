'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Search, MapPin, Truck, Package, Clock, CheckCircle, Navigation } from 'lucide-react';

export default function TrackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();
  const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, router]);

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const mockTracking = trackingId ? {
    shipmentNumber: trackingId.toUpperCase(),
    status: 'IN_TRANSIT',
    origin: 'Los Angeles, CA',
    destination: 'New York, NY',
    eta: 'Jan 18, 2024 - 2:30 PM',
    progress: 65,
    currentLocation: 'Denver, CO',
    lastUpdate: '5 minutes ago',
  } : null;

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'IN_TRANSIT': 'bg-green-500',
      'OUT_FOR_DELIVERY': 'bg-yellow-500',
      'DELIVERED': 'bg-blue-500',
      'PENDING': 'bg-gray-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Track Shipment</h1>
          <p className="text-muted-foreground">Track your shipments in real-time</p>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle>Enter Tracking Number</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => { e.preventDefault(); }} className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter tracking number (e.g., SHP-2024-001)"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit">Track</Button>
            </form>
          </CardContent>
        </Card>

        {/* Tracking Result */}
        {mockTracking && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Map */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="h-5 w-5 text-primary animate-pulse" />
                  Live Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative h-80 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 overflow-hidden">
                  {/* Grid pattern */}
                  <div className="absolute inset-0 opacity-20">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                  </div>
                  
                  {/* Route line */}
                  <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M 20 70 Q 50 50 80 30" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="5,5" />
                  </svg>
                  
                  {/* Current position */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="relative">
                      <div className="absolute -inset-3 bg-primary/20 rounded-full animate-ping" />
                      <div className="relative h-8 w-8 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center">
                        <Truck className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="absolute bottom-2 left-2 bg-white/90 dark:bg-slate-800/90 rounded-md px-3 py-2">
                    <p className="text-sm font-medium">Current: {mockTracking.currentLocation}</p>
                    <p className="text-xs text-muted-foreground">Updated {mockTracking.lastUpdate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Details */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Shipment Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Tracking #</span>
                    <span className="font-medium">{mockTracking.shipmentNumber}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge className={getStatusColor(mockTracking.status)}>
                      {mockTracking.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{mockTracking.progress}%</span>
                    </div>
                    <Progress value={mockTracking.progress} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">ETA</span>
                    <span className="font-medium">{mockTracking.eta}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Route</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-3 w-3 rounded-full bg-green-500 mt-1" />
                    <div>
                      <p className="text-sm text-muted-foreground">Origin</p>
                      <p className="font-medium">{mockTracking.origin}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="h-3 w-3 rounded-full bg-red-500 mt-1" />
                    <div>
                      <p className="text-sm text-muted-foreground">Destination</p>
                      <p className="font-medium">{mockTracking.destination}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
