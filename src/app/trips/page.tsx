'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TripStatusBadge } from '@/components/ui/status-badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { 
  Plus, 
  MapPin, 
  Clock, 
  Truck, 
  User,
  Package,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface Trip {
  id: string;
  tripNumber: string;
  status: string;
  originCity: string;
  originState: string;
  destinationCity: string;
  destinationState: string;
  estimatedDistance: number | null;
  estimatedDuration: number | null;
  actualDistance: number | null;
  pickupDate: string | null;
  deliveryDate: string | null;
  vendor: { companyName: string } | null;
  driver: { firstName: string; lastName: string } | null;
  vehicle: { licensePlate: string } | null;
  shipment: { shipmentNumber: string } | null;
  createdAt: string;
}

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await fetch('/api/trips');
      if (response.ok) {
        const result = await response.json();
        // Handle nested response format
        const tripList = result.data?.data || result.data || result.trips || [];
        setTrips(Array.isArray(tripList) ? tripList : []);
      }
    } catch (error) {
      console.error('Failed to fetch trips:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats from trips
  const plannedCount = trips.filter(t => t.status === 'PLANNED').length;
  const inTransitCount = trips.filter(t => ['IN_TRANSIT', 'EN_ROUTE_TO_PICKUP', 'LOADING'].includes(t.status)).length;
  const completedCount = trips.filter(t => t.status === 'COMPLETED').length;
  const exceptionCount = trips.filter(t => t.status === 'EXCEPTION').length;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <PageHeader 
          title="Trips" 
          description="Manage active trips and track deliveries in real-time"
        >
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Dispatch Trip
          </Button>
        </PageHeader>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Planned</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{plannedCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">In Transit</CardTitle>
              <Truck className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inTransitCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Exceptions</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{exceptionCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Trips List */}
        <Card>
          <CardHeader>
            <CardTitle>All Trips</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <LoadingSpinner />
            ) : trips.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="No trips found"
                description="Dispatch your first trip to get started"
                action={{
                  label: 'Dispatch Trip',
                  onClick: () => {},
                }}
              />
            ) : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{trip.tripNumber}</span>
                          <TripStatusBadge status={trip.status} />
                        </div>
                        <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {trip.originCity}, {trip.originState} → {trip.destinationCity}, {trip.destinationState}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                          {trip.driver && (
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {trip.driver.firstName} {trip.driver.lastName}
                            </span>
                          )}
                          {trip.vehicle && (
                            <span className="flex items-center gap-1">
                              <Truck className="h-3 w-3" />
                              {trip.vehicle.licensePlate}
                            </span>
                          )}
                          {trip.shipment && (
                            <span className="flex items-center gap-1">
                              <Package className="h-3 w-3" />
                              {trip.shipment.shipmentNumber}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">View Details</Button>
                      <Button variant="outline" size="sm">Track</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
