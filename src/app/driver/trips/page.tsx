'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Truck,
  MapPin,
  Clock,
  DollarSign,
  Search,
  Filter,
  ChevronRight,
  Package,
  Calendar,
  CheckCircle,
  AlertCircle,
  Route,
} from 'lucide-react';
import type { TripStatus } from '@/types';

// Loading screen component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="space-y-4 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground">Loading trips...</p>
      </div>
    </div>
  );
}

// Mock trips data
const mockTrips = [
  {
    id: 'TRP-001',
    tripNumber: 'TRP-2024-001',
    status: 'IN_TRANSIT' as TripStatus,
    origin: 'Los Angeles, CA',
    destination: 'Phoenix, AZ',
    distance: 370,
    pickupDate: '2024-03-08T08:00:00Z',
    deliveryDate: '2024-03-08T14:00:00Z',
    cargoType: 'Electronics',
    weight: 12000,
    rate: 2500,
    vehicle: 'Truck - ABC 1234',
  },
  {
    id: 'TRP-002',
    tripNumber: 'TRP-2024-002',
    status: 'COMPLETED' as TripStatus,
    origin: 'San Diego, CA',
    destination: 'Las Vegas, NV',
    distance: 330,
    pickupDate: '2024-03-07T06:00:00Z',
    deliveryDate: '2024-03-07T12:00:00Z',
    cargoType: 'Furniture',
    weight: 8000,
    rate: 1800,
    vehicle: 'Truck - ABC 1234',
  },
  {
    id: 'TRP-003',
    tripNumber: 'TRP-2024-003',
    status: 'DISPATCHED' as TripStatus,
    origin: 'Phoenix, AZ',
    destination: 'Tucson, AZ',
    distance: 115,
    pickupDate: '2024-03-09T10:00:00Z',
    deliveryDate: '2024-03-09T14:00:00Z',
    cargoType: 'General Freight',
    weight: 15000,
    rate: 950,
    vehicle: 'Truck - ABC 1234',
  },
  {
    id: 'TRP-004',
    tripNumber: 'TRP-2024-004',
    status: 'PLANNED' as TripStatus,
    origin: 'Tucson, AZ',
    destination: 'El Paso, TX',
    distance: 315,
    pickupDate: '2024-03-10T08:00:00Z',
    deliveryDate: '2024-03-10T16:00:00Z',
    cargoType: 'Auto Parts',
    weight: 10000,
    rate: 2100,
    vehicle: 'Truck - ABC 1234',
  },
  {
    id: 'TRP-005',
    tripNumber: 'TRP-2024-005',
    status: 'COMPLETED' as TripStatus,
    origin: 'Los Angeles, CA',
    destination: 'San Francisco, CA',
    distance: 380,
    pickupDate: '2024-03-05T07:00:00Z',
    deliveryDate: '2024-03-05T14:00:00Z',
    cargoType: 'Consumer Goods',
    weight: 14000,
    rate: 2800,
    vehicle: 'Truck - ABC 1234',
  },
];

const statusConfig: Record<TripStatus, { label: string; color: string; bgColor: string }> = {
  PLANNED: { label: 'Planned', color: 'text-gray-600', bgColor: 'bg-gray-100' },
  DISPATCHED: { label: 'Dispatched', color: 'text-blue-600', bgColor: 'bg-blue-100' },
  EN_ROUTE_TO_PICKUP: { label: 'En Route to Pickup', color: 'text-purple-600', bgColor: 'bg-purple-100' },
  AT_PICKUP: { label: 'At Pickup', color: 'text-indigo-600', bgColor: 'bg-indigo-100' },
  LOADING: { label: 'Loading', color: 'text-cyan-600', bgColor: 'bg-cyan-100' },
  IN_TRANSIT: { label: 'In Transit', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  AT_DELIVERY: { label: 'At Delivery', color: 'text-teal-600', bgColor: 'bg-teal-100' },
  UNLOADING: { label: 'Unloading', color: 'text-emerald-600', bgColor: 'bg-emerald-100' },
  COMPLETED: { label: 'Completed', color: 'text-green-600', bgColor: 'bg-green-100' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-600', bgColor: 'bg-red-100' },
  ON_HOLD: { label: 'On Hold', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  EXCEPTION: { label: 'Exception', color: 'text-red-700', bgColor: 'bg-red-200' },
};

export default function DriverTripsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login/driver');
      return;
    }
    if (userRole && userRole !== 'DRIVER') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || (userRole && userRole !== 'DRIVER')) {
    return null;
  }

  // Filter trips
  const filteredTrips = mockTrips.filter((trip) => {
    const matchesSearch = 
      trip.tripNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.cargoType.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || trip.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Stats
  const completedTrips = mockTrips.filter(t => t.status === 'COMPLETED').length;
  const activeTrips = mockTrips.filter(t => ['IN_TRANSIT', 'DISPATCHED', 'LOADING', 'UNLOADING'].includes(t.status)).length;
  const upcomingTrips = mockTrips.filter(t => ['PLANNED', 'EN_ROUTE_TO_PICKUP'].includes(t.status)).length;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">My Trips</h1>
          <p className="text-muted-foreground">
            View and manage your assigned trips
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Trips</p>
                  <p className="text-2xl font-bold text-orange-600">{activeTrips}</p>
                </div>
                <Truck className="h-8 w-8 text-orange-600/20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold text-green-600">{completedTrips}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600/20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Upcoming</p>
                  <p className="text-2xl font-bold text-blue-600">{upcomingTrips}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search trips..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PLANNED">Planned</SelectItem>
                  <SelectItem value="DISPATCHED">Dispatched</SelectItem>
                  <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="ON_HOLD">On Hold</SelectItem>
                  <SelectItem value="EXCEPTION">Exception</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Trips List */}
        <div className="space-y-4">
          {filteredTrips.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Truck className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-semibold">No trips found</h3>
                <p className="text-muted-foreground mt-2">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'You have no trips assigned yet'}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredTrips.map((trip) => (
              <Card key={trip.id} className="hover:border-primary/30 transition-colors">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Trip Info */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-lg">{trip.tripNumber}</span>
                        <Badge className={`${statusConfig[trip.status].bgColor} ${statusConfig[trip.status].color}`}>
                          {statusConfig[trip.status].label}
                        </Badge>
                      </div>
                      
                      {/* Route */}
                      <div className="flex items-center gap-2 text-sm">
                        <div className="flex items-center gap-1">
                          <div className="h-2 w-2 rounded-full bg-green-500"></div>
                          <span className="text-muted-foreground">{trip.origin}</span>
                        </div>
                        <Route className="h-4 w-4 text-muted-foreground mx-2" />
                        <div className="flex items-center gap-1">
                          <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                          <span className="text-muted-foreground">{trip.destination}</span>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(trip.pickupDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{trip.distance} mi</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Package className="h-4 w-4" />
                          <span>{trip.cargoType}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <DollarSign className="h-4 w-4" />
                          <span className="font-medium text-foreground">${trip.rate.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 lg:flex-col lg:items-end">
                      <Button 
                        variant="outline" 
                        className="w-full lg:w-auto"
                        onClick={() => router.push(`/trips/${trip.id}`)}
                      >
                        View Details
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                      {trip.status === 'IN_TRANSIT' && (
                        <Button className="w-full lg:w-auto">
                          <MapPin className="mr-2 h-4 w-4" />
                          Navigate
                        </Button>
                      )}
                      {trip.status === 'DISPATCHED' && (
                        <Button className="w-full lg:w-auto">
                          <Truck className="mr-2 h-4 w-4" />
                          Start Trip
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}
