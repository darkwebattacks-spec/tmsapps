'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import {
  Package,
  Truck,
  MapPin,
  DollarSign,
  Plus,
  ArrowRight,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { format } from 'date-fns';

interface Shipment {
  id: string;
  shipmentNumber: string;
  status: string;
  priority: string;
  description?: string;
  totalWeight?: number;
  totalPieces?: number;
  createdAt: string;
  pickupDate?: string;
  deliveryDate?: string;
  stops?: Array<{
    id: string;
    type: string;
    city: string;
    state: string;
    address: string;
  }>;
  shipper?: {
    companyName: string;
  };
}

export function ShipperDashboard() {
  const router = useRouter();
  const { user } = useAppStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    inTransit: 0,
    delivered: 0,
    pending: 0,
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/shipments?limit=10', { credentials: 'include' });
      
      if (res.ok) {
        const data = await res.json();
        const allShipments = Array.isArray(data.data) ? data.data : [];
        setShipments(allShipments);
        
        setStats({
          total: allShipments.length,
          inTransit: allShipments.filter((s: Shipment) => s.status === 'IN_TRANSIT').length,
          delivered: allShipments.filter((s: Shipment) => s.status === 'DELIVERED').length,
          pending: allShipments.filter((s: Shipment) => ['DRAFT', 'PENDING', 'CONFIRMED'].includes(s.status)).length,
        });
      }
    } catch (err) {
      console.error('Error fetching shipments:', err);
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'DRAFT': 'secondary',
      'PENDING': 'secondary',
      'CONFIRMED': 'default',
      'IN_TRANSIT': 'default',
      'DELIVERED': 'outline',
    };
    return colors[status] || 'secondary';
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Shipper Dashboard</h1>
          <p className="text-muted-foreground">Manage your shipments and track deliveries</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/shipments/new">
              <Plus className="mr-2 h-4 w-4" />
              Book Shipment
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Shipments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">In Transit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inTransit}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Shipments</CardTitle>
            <CardDescription>Your shipment history</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/shipments">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {shipments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No shipments yet</p>
              <Button className="mt-4" asChild>
                <Link href="/shipments/new">Book Your First Shipment</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {shipments.slice(0, 5).map((shipment) => (
                <div key={shipment.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-4">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{shipment.shipmentNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {shipment.stops?.[0]?.city}, {shipment.stops?.[0]?.state} → {shipment.stops?.[shipment.stops.length - 1]?.city}
                      </p>
                    </div>
                  </div>
                  <Badge variant={getStatusColor(shipment.status)}>{shipment.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:bg-accent/50" onClick={() => router.push('/shipments/new')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="h-5 w-5" />
              Book Shipment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Create a new shipment request</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:bg-accent/50" onClick={() => router.push('/billing')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5" />
              Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">View billing history</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:bg-accent/50" onClick={() => router.push('/shipments')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5" />
              Track Shipments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Track your active shipments</p>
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
          <Card key={i}><CardContent className="pt-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
        ))}
      </div>
    </div>
  );
}

export default ShipperDashboard;
