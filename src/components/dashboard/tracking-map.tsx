'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Truck, Navigation, RefreshCw, Maximize2 } from 'lucide-react';

const activeVehicles = [
  {
    id: 'VEH-001',
    driver: 'John Smith',
    tripId: 'TRP-2024-156',
    status: 'IN_TRANSIT',
    location: 'I-40, Near Flagstaff, AZ',
    speed: 65,
    heading: 'East',
    destination: 'Albuquerque, NM',
  },
  {
    id: 'VEH-002',
    driver: 'Mike Johnson',
    tripId: 'TRP-2024-157',
    status: 'EN_ROUTE_TO_PICKUP',
    location: 'Downtown LA, CA',
    speed: 25,
    heading: 'North',
    destination: 'Warehouse A',
  },
  {
    id: 'VEH-003',
    driver: 'Sarah Wilson',
    tripId: 'TRP-2024-158',
    status: 'AT_DELIVERY',
    location: 'Miami, FL',
    speed: 0,
    heading: 'Stationary',
    destination: 'Customer Site',
  },
  {
    id: 'VEH-004',
    driver: 'Tom Brown',
    tripId: 'TRP-2024-159',
    status: 'LOADING',
    location: 'Warehouse B, Denver, CO',
    speed: 0,
    heading: 'Stationary',
    destination: 'Phoenix, AZ',
  },
];

const statusColors: Record<string, string> = {
  IN_TRANSIT: 'bg-green-500',
  EN_ROUTE_TO_PICKUP: 'bg-blue-500',
  AT_DELIVERY: 'bg-yellow-500',
  LOADING: 'bg-purple-500',
  AT_PICKUP: 'bg-cyan-500',
};

export function TrackingMap() {
  return (
    <Card className="col-span-full lg:col-span-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Live Tracking</CardTitle>
          <CardDescription>Real-time vehicle positions</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8">
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Map Placeholder */}
        <div className="relative h-48 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 mb-4 overflow-hidden">
          {/* Map grid pattern */}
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
          
          {/* Vehicle markers */}
          <div className="absolute top-1/4 left-1/4">
            <div className="relative">
              <div className="absolute -inset-2 bg-green-500/20 rounded-full animate-ping" />
              <div className="relative h-4 w-4 bg-green-500 rounded-full border-2 border-white shadow-lg" />
            </div>
          </div>
          <div className="absolute top-1/2 left-1/2">
            <div className="relative">
              <div className="absolute -inset-2 bg-blue-500/20 rounded-full animate-ping" />
              <div className="relative h-4 w-4 bg-blue-500 rounded-full border-2 border-white shadow-lg" />
            </div>
          </div>
          <div className="absolute bottom-1/4 right-1/4">
            <div className="relative">
              <div className="absolute -inset-2 bg-yellow-500/20 rounded-full animate-ping" />
              <div className="relative h-4 w-4 bg-yellow-500 rounded-full border-2 border-white shadow-lg" />
            </div>
          </div>
          <div className="absolute top-1/3 right-1/3">
            <div className="relative">
              <div className="absolute -inset-2 bg-purple-500/20 rounded-full animate-ping" />
              <div className="relative h-4 w-4 bg-purple-500 rounded-full border-2 border-white shadow-lg" />
            </div>
          </div>
          
          {/* Legend */}
          <div className="absolute bottom-2 left-2 bg-white/90 dark:bg-slate-800/90 rounded-md px-2 py-1 text-xs">
            <span className="text-muted-foreground">Active: {activeVehicles.length} vehicles</span>
          </div>
        </div>

        {/* Vehicle List */}
        <div className="space-y-2">
          {activeVehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="flex items-center gap-3 p-2 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer"
            >
              <div className={`h-2 w-2 rounded-full ${statusColors[vehicle.status]}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{vehicle.id}</span>
                  <span className="text-xs text-muted-foreground">• {vehicle.driver}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{vehicle.location}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-sm">
                  <Navigation className="h-3 w-3" />
                  <span>{vehicle.speed} mph</span>
                </div>
                <span className="text-xs text-muted-foreground">{vehicle.heading}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
