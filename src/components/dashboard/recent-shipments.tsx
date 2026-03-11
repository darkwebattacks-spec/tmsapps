'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getShipmentStatusConfig } from '@/lib/helpers';
import { formatDistanceToNow } from 'date-fns';
import { Package, MapPin, Clock, ArrowRight, ExternalLink } from 'lucide-react';

const recentShipments = [
  {
    id: '1',
    shipmentNumber: 'SHP-2024-001',
    status: 'IN_TRANSIT',
    origin: 'Los Angeles, CA',
    destination: 'New York, NY',
    priority: 'HIGH',
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: '2',
    shipmentNumber: 'SHP-2024-002',
    status: 'OUT_FOR_DELIVERY',
    origin: 'Chicago, IL',
    destination: 'Miami, FL',
    priority: 'NORMAL',
    createdAt: new Date(Date.now() - 1000 * 60 * 45),
  },
  {
    id: '3',
    shipmentNumber: 'SHP-2024-003',
    status: 'DISPATCHED',
    origin: 'Seattle, WA',
    destination: 'Denver, CO',
    priority: 'LOW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60),
  },
  {
    id: '4',
    shipmentNumber: 'SHP-2024-004',
    status: 'DELIVERED',
    origin: 'Houston, TX',
    destination: 'Phoenix, AZ',
    priority: 'NORMAL',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
  {
    id: '5',
    shipmentNumber: 'SHP-2024-005',
    status: 'EXCEPTION',
    origin: 'Boston, MA',
    destination: 'Atlanta, GA',
    priority: 'URGENT',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
  },
];

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-800',
  NORMAL: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  URGENT: 'bg-red-100 text-red-800',
};

export function RecentShipments() {
  return (
    <Card className="col-span-full lg:col-span-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Shipments</CardTitle>
          <CardDescription>Latest shipment activities</CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/shipments">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          <div className="space-y-4">
            {recentShipments.map((shipment) => {
              const statusConfig = getShipmentStatusConfig(shipment.status);
              return (
                <div
                  key={shipment.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Package className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{shipment.shipmentNumber}</span>
                      <Badge variant="outline" className={priorityColors[shipment.priority]}>
                        {shipment.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{shipment.origin}</span>
                      <ArrowRight className="h-3 w-3 mx-1" />
                      <span className="truncate">{shipment.destination}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          statusConfig.color === 'success' ? 'bg-green-100 text-green-800' :
                          statusConfig.color === 'primary' ? 'bg-blue-100 text-blue-800' :
                          statusConfig.color === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                          statusConfig.color === 'destructive' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {statusConfig.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(shipment.createdAt, { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
