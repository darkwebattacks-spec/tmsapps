'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { useToast } from '@/hooks/use-toast';
import {
  Truck,
  History,
  Star,
  DollarSign,
  MapPin,
  Navigation,
  Clock,
  CheckCircle,
  AlertTriangle,
  Play,
  FileText,
  User,
  Calendar,
  ArrowRight,
  RefreshCw,
  Phone,
  Fuel,
  Package,
  Target,
} from 'lucide-react';
import { formatDistanceToNow, format, isToday, isTomorrow, differenceInMinutes } from 'date-fns';

// Types based on API response
interface DriverStats {
  totalTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  activeTrips: number;
  onTimeRate: number;
}

interface Driver {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  rating: number;
  totalTrips: number;
  completedTrips: number;
  onTimeRate: number;
  licenseNumber?: string;
  licenseExpiry?: string;
  status: string;
  vendor?: {
    id: string;
    companyName: string;
  };
  stats: DriverStats;
  currentTrip: CurrentTrip | null;
}

interface TripStop {
  id: string;
  sequence: number;
  type: string;
  address: string;
  city: string;
  state: string;
  status: string;
  plannedDate?: string;
  locationName?: string;
}

interface CurrentTrip {
  id: string;
  tripNumber: string;
  status: string;
  originLocation?: string;
  destinationLocation?: string;
  plannedStartTime?: string;
  plannedEndTime?: string;
  actualStartTime?: string;
  plannedDistance?: number;
  actualDistance?: number;
  rate?: number;
  currency?: string;
  vehicle?: {
    id: string;
    registrationNo: string;
    make?: string;
    model?: string;
    vehicleType?: { name: string };
  };
  shipment?: {
    id: string;
    shipmentNumber: string;
    totalWeight?: number;
    totalPieces?: number;
  };
  TripStop?: TripStop[];
  firstStop?: TripStop;
  lastStop?: TripStop;
  totalStops?: number;
}

interface Trip {
  id: string;
  tripNumber: string;
  status: string;
  originLocation?: string;
  destinationLocation?: string;
  plannedStartTime?: string;
  plannedEndTime?: string;
  plannedDistance?: number;
  rate?: number;
  currency?: string;
  firstStop?: TripStop;
  lastStop?: TripStop;
  driver?: {
    firstName: string;
    lastName: string;
    phone: string;
  };
  vehicle?: {
    registrationNo: string;
  };
}

interface EarningsData {
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
  thisMonth: number;
  pendingPayout: number;
}

export function DriverDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [currentTrip, setCurrentTrip] = useState<CurrentTrip | null>(null);
  const [todayTrips, setTodayTrips] = useState<Trip[]>([]);
  const [upcomingTrips, setUpcomingTrips] = useState<Trip[]>([]);
  const [earnings, setEarnings] = useState<EarningsData | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch driver data
      const driverRes = await fetch('/api/drivers', {
        credentials: 'include',
      });

      if (!driverRes.ok) {
        throw new Error('Failed to fetch driver data');
      }

      const driverData = await driverRes.json();
      
      // Ensure driverData.data is an array before accessing
      if (Array.isArray(driverData.data) && driverData.data.length > 0) {
        const driverInfo = driverData.data[0];
        setDriver(driverInfo);
        setCurrentTrip(driverInfo.currentTrip);
      }

      // Fetch trips data - today and upcoming
      const [todayRes, upcomingRes] = await Promise.all([
        fetch(`/api/trips?limit=10&sortBy=plannedStartTime&sortOrder=asc`, {
          credentials: 'include',
        }),
        fetch(`/api/trips?status=PLANNED,DISPATCHED&limit=5&sortBy=plannedStartTime&sortOrder=asc`, {
          credentials: 'include',
        }),
      ]);

      if (todayRes.ok) {
        const todayData = await todayRes.json();
        // Ensure allTrips is always an array
        const allTrips = Array.isArray(todayData.data) ? todayData.data : [];
        // Filter for today's trips
        const filteredTodayTrips = allTrips.filter((trip: Trip) => {
          if (!trip.plannedStartTime) return false;
          const tripDate = new Date(trip.plannedStartTime);
          return isToday(tripDate);
        });
        setTodayTrips(filteredTodayTrips);
        
        // Calculate earnings from completed trips
        const completedTrips = allTrips.filter((t: Trip) => t.status === 'COMPLETED');
        const thisMonthTrips = completedTrips.filter((t: Trip) => {
          if (!t.plannedEndTime) return false;
          const tripDate = new Date(t.plannedEndTime);
          const monthStart = new Date();
          monthStart.setDate(1);
          monthStart.setHours(0, 0, 0, 0);
          return tripDate >= monthStart;
        });
        
        const thisWeekTrips = completedTrips.filter((t: Trip) => {
          if (!t.plannedEndTime) return false;
          const tripDate = new Date(t.plannedEndTime);
          const weekStart = new Date();
          weekStart.setDate(weekStart.getDate() - weekStart.getDay());
          weekStart.setHours(0, 0, 0, 0);
          return tripDate >= weekStart;
        });

        setEarnings({
          today: completedTrips
            .filter((t: Trip) => {
              if (!t.plannedEndTime) return false;
              return isToday(new Date(t.plannedEndTime));
            })
            .reduce((sum: number, t: Trip) => sum + (t.rate || 0), 0),
          yesterday: completedTrips
            .filter((t: Trip) => {
              if (!t.plannedEndTime) return false;
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              const tripDate = new Date(t.plannedEndTime);
              return format(tripDate, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd');
            })
            .reduce((sum: number, t: Trip) => sum + (t.rate || 0), 0),
          thisWeek: thisWeekTrips.reduce((sum: number, t: Trip) => sum + (t.rate || 0), 0),
          lastWeek: 0, // Would need separate API call
          thisMonth: thisMonthTrips.reduce((sum: number, t: Trip) => sum + (t.rate || 0), 0),
          pendingPayout: thisMonthTrips.reduce((sum: number, t: Trip) => sum + (t.rate || 0), 0) * 0.8, // Placeholder
        });
      }

      if (upcomingRes.ok) {
        const upcomingData = await upcomingRes.json();
        // Ensure upcomingData.data is always an array
        const upcomingTripsList = Array.isArray(upcomingData.data) ? upcomingData.data : [];
        // Filter for future trips (not today)
        const futureTrips = upcomingTripsList.filter((trip: Trip) => {
          if (!trip.plannedStartTime) return false;
          const tripDate = new Date(trip.plannedStartTime);
          return !isToday(tripDate) && tripDate >= new Date();
        });
        setUpcomingTrips(futureTrips.slice(0, 5));
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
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
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  // Calculate progress for current trip
  const calculateTripProgress = (trip: CurrentTrip): number => {
    if (!trip.TripStop || trip.TripStop.length === 0) return 0;
    const completedStops = trip.TripStop.filter(s => s.status === 'COMPLETED').length;
    return Math.round((completedStops / trip.TripStop.length) * 100);
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      'PLANNED': 'bg-blue-500',
      'DISPATCHED': 'bg-indigo-500',
      'EN_ROUTE_TO_PICKUP': 'bg-yellow-500',
      'AT_PICKUP': 'bg-orange-500',
      'LOADING': 'bg-amber-500',
      'IN_TRANSIT': 'bg-green-500',
      'AT_DELIVERY': 'bg-teal-500',
      'UNLOADING': 'bg-cyan-500',
      'COMPLETED': 'bg-gray-500',
      'CANCELLED': 'bg-red-500',
    };
    return statusColors[status] || 'bg-gray-500';
  };

  // Format status for display
  const formatStatus = (status: string): string => {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          {error}
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Driver Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome, {driver?.firstName || user?.firstName || 'Driver'}! View your trips and earnings.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/driver/documents">
              <FileText className="mr-2 h-4 w-4" />
              Documents
            </Link>
          </Button>
          <Button asChild>
            <Link href="/driver/trips">
              <Truck className="mr-2 h-4 w-4" />
              My Trips
            </Link>
          </Button>
        </div>
      </div>

      {/* Current Trip Status */}
      {currentTrip && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-primary animate-pulse" />
                Current Trip
              </CardTitle>
              <Badge className={`${getStatusBadge(currentTrip.status)} animate-pulse`}>
                {formatStatus(currentTrip.status)}
              </Badge>
            </div>
            <CardDescription>
              {currentTrip.tripNumber}
              {currentTrip.actualStartTime && (
                <> • Started {formatDistanceToNow(new Date(currentTrip.actualStartTime), { addSuffix: true })}</>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Route Progress */}
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                    <div>
                      <p className="text-sm font-medium">Origin</p>
                      <p className="text-xs text-muted-foreground">
                        {currentTrip.originLocation || currentTrip.firstStop?.address || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <div>
                      <p className="text-sm font-medium">Destination</p>
                      <p className="text-xs text-muted-foreground">
                        {currentTrip.destinationLocation || currentTrip.lastStop?.address || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{currentTrip.plannedDistance || '--'} mi</p>
                  {currentTrip.plannedEndTime && (
                    <p className="text-sm text-muted-foreground">
                      ETA: {formatDistanceToNow(new Date(currentTrip.plannedEndTime), { addSuffix: true })}
                    </p>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{calculateTripProgress(currentTrip)}%</span>
                </div>
                <Progress value={calculateTripProgress(currentTrip)} className="h-3" />
                {currentTrip.totalStops && (
                  <p className="text-xs text-center text-muted-foreground">
                    {currentTrip.totalStops} stops total
                  </p>
                )}
              </div>

              {/* Trip Details */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm font-medium">
                    {currentTrip.vehicle?.registrationNo || 'N/A'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {currentTrip.vehicle?.vehicleType?.name || 'Vehicle'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {currentTrip.shipment?.totalWeight 
                      ? `${currentTrip.shipment.totalWeight.toLocaleString()} lbs`
                      : '--'}
                  </p>
                  <p className="text-xs text-muted-foreground">Cargo Weight</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-green-600">
                    ${currentTrip.rate?.toLocaleString() || '--'}
                  </p>
                  <p className="text-xs text-muted-foreground">Trip Rate</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button className="flex-1" asChild>
                  <Link href={`/driver/trips`}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Update Status
                  </Link>
                </Button>
                <Button variant="outline">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="outline">
                  <Fuel className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed Trips</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{driver?.stats?.completedTrips || 0}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">My Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {driver?.rating?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">Based on {driver?.totalTrips || 0} trips</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${earnings?.thisWeek?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">Earnings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${earnings?.thisMonth?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">Earnings</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule & Trip Map */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today&apos;s Schedule
            </CardTitle>
            <CardDescription>Your scheduled trips for today</CardDescription>
          </CardHeader>
          <CardContent>
            {todayTrips.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No trips scheduled for today</p>
              </div>
            ) : (
              <ScrollArea className="h-64">
                <div className="space-y-3">
                  {todayTrips.map((item, index) => (
                    <div key={item.id}>
                      {index > 0 && <Separator className="my-3" />}
                      <div 
                        className="flex items-center gap-4 cursor-pointer hover:bg-accent/50 p-2 rounded-lg transition-colors"
                        onClick={() => router.push(`/driver/trips`)}
                      >
                        <div className="text-center min-w-12">
                          <p className="text-lg font-bold">
                            {item.plannedStartTime 
                              ? format(new Date(item.plannedStartTime), 'HH:mm')
                              : '--:--'}
                          </p>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{item.tripNumber}</p>
                            <Badge className={getStatusBadge(item.status)}>
                              {formatStatus(item.status)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {item.originLocation || item.firstStop?.address || 'Origin'} → {item.destinationLocation || item.lastStop?.address || 'Destination'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-green-600">${item.rate?.toLocaleString() || '--'}</p>
                          <p className="text-xs text-muted-foreground">{item.plannedDistance || '--'} mi</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* Trip Route Map Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Trip Route
            </CardTitle>
            <CardDescription>Your current route</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative h-64 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 mb-4 overflow-hidden">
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
              
              {/* Origin marker */}
              <div className="absolute bottom-8 left-8">
                <div className="h-4 w-4 rounded-full bg-green-500 border-2 border-white shadow-lg animate-pulse" />
              </div>
              
              {/* Current position marker */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <div className="absolute -inset-3 bg-primary/20 rounded-full animate-ping" />
                  <div className="relative h-6 w-6 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center">
                    <Truck className="h-3 w-3 text-white" />
                  </div>
                </div>
              </div>
              
              {/* Destination marker */}
              <div className="absolute top-8 right-8">
                <div className="h-4 w-4 rounded-full bg-red-500 border-2 border-white shadow-lg" />
              </div>
              
              <div className="absolute bottom-2 left-2 bg-white/90 dark:bg-slate-800/90 rounded-md px-2 py-1 text-xs">
                <span className="text-muted-foreground">
                  ETA: {currentTrip?.plannedEndTime 
                    ? formatDistanceToNow(new Date(currentTrip.plannedEndTime), { addSuffix: true })
                    : '--'}
                </span>
              </div>
            </div>
            
            <Button variant="outline" className="w-full">
              <Navigation className="mr-2 h-4 w-4" />
              Open Navigation
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Earnings Summary & Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Earnings Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Earnings Summary
            </CardTitle>
            <CardDescription>Your earnings breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {earnings && (
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">Today</span>
                  <span className="font-bold">${earnings.today.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">Yesterday</span>
                  <span className="font-bold">${earnings.yesterday.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">This Week</span>
                  <span className="font-bold text-green-600">${earnings.thisWeek.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">Last Week</span>
                  <span className="font-bold">${earnings.lastWeek.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">This Month</span>
                  <span className="font-bold text-lg">${earnings.thisMonth.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 bg-primary/5 px-3 rounded-lg">
                  <span className="font-medium">Pending Payout</span>
                  <span className="font-bold text-primary">${earnings.pendingPayout.toLocaleString()}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Performance Stats
            </CardTitle>
            <CardDescription>Your service quality metrics</CardDescription>
          </CardHeader>
          <CardContent>
            {driver && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                      <Star className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium">Overall Rating</p>
                      <p className="text-xs text-muted-foreground">Based on {driver.totalTrips} trips</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{driver.rating?.toFixed(1) || '0.0'}</p>
                    <p className="text-xs text-muted-foreground">out of 5.0</p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-muted-foreground">On-Time Delivery Rate</span>
                      <span className="text-sm font-bold">{driver.stats?.onTimeRate?.toFixed(1) || 0}%</span>
                    </div>
                    <Progress value={driver.stats?.onTimeRate || 0} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-muted-foreground">Total Completed Trips</span>
                      <span className="text-sm font-bold">{driver.stats?.completedTrips || 0}</span>
                    </div>
                    <Progress value={100} className="h-2" />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Trips */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Upcoming Trips</CardTitle>
            <CardDescription>Your scheduled trips</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/driver/trips">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {upcomingTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Truck className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No upcoming trips scheduled</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingTrips.map((trip) => (
                <div
                  key={trip.id}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => router.push('/driver/trips')}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{trip.tripNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {trip.originLocation || trip.firstStop?.address || 'Origin'} → {trip.destinationLocation || trip.lastStop?.address || 'Destination'}
                      </p>
                      {trip.plannedStartTime && (
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(trip.plannedStartTime), 'EEEE, MMM d • h:mm a')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">${trip.rate?.toLocaleString() || '--'}</p>
                    <p className="text-sm text-muted-foreground">{trip.plannedDistance || '--'} mi</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-auto py-4 justify-start" asChild>
              <Link href="/driver/trips">
                <Play className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <p className="font-medium">Start Trip</p>
                  <p className="text-xs text-muted-foreground">Begin your next trip</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 justify-start" asChild>
              <Link href="/driver/trips">
                <CheckCircle className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <p className="font-medium">Update Status</p>
                  <p className="text-xs text-muted-foreground">Report progress</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 justify-start" asChild>
              <Link href="/driver/documents">
                <FileText className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <p className="font-medium">View Documents</p>
                  <p className="text-xs text-muted-foreground">Licenses & records</p>
                </div>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 justify-start" asChild>
              <Link href="/driver/profile">
                <User className="mr-3 h-5 w-5" />
                <div className="text-left">
                  <p className="font-medium">My Profile</p>
                  <p className="text-xs text-muted-foreground">Update info</p>
                </div>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-64" />
      </div>
      
      <Card className="border-primary">
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-7 w-12 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default DriverDashboard;
