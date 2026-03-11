'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertTriangle,
  AlertCircle,
  AlertOctagon,
  Info,
  CheckCircle,
  Clock,
  MapPin,
  Truck,
} from 'lucide-react';

interface Alert {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  message: string;
  tripId?: string;
  driverId?: string;
  vehicleId?: string;
  location?: string;
  createdAt: Date;
  acknowledged: boolean;
}

const initialAlerts: Alert[] = [
  {
    id: '1',
    type: 'ROUTE_DEVIATION',
    severity: 'HIGH',
    title: 'Route Deviation Detected',
    message: 'Trip TRP-2024-156 has deviated 5.2km from planned route',
    tripId: 'TRP-2024-156',
    location: 'I-40, Near Flagstaff, AZ',
    createdAt: new Date(Date.now() - 1000 * 60 * 5),
    acknowledged: false,
  },
  {
    id: '2',
    type: 'DELAY',
    severity: 'MEDIUM',
    title: 'Delivery Delay Expected',
    message: 'Shipment SHP-2024-089 will be delayed by approximately 2 hours due to traffic',
    tripId: 'TRP-2024-142',
    location: 'I-95, Near Richmond, VA',
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    acknowledged: false,
  },
  {
    id: '3',
    type: 'DOCUMENT_EXPIRY',
    severity: 'LOW',
    title: 'License Expiring Soon',
    message: 'Driver John Doe\'s license expires in 7 days',
    driverId: 'DRV-001',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    acknowledged: true,
  },
  {
    id: '4',
    type: 'GEOFENCE_ENTRY',
    severity: 'MEDIUM',
    title: 'Geofence Alert',
    message: 'Vehicle VEH-004 entered restricted zone at Warehouse B',
    vehicleId: 'VEH-004',
    location: 'Warehouse B, Denver, CO',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
    acknowledged: true,
  },
  {
    id: '5',
    type: 'SPEED_VIOLATION',
    severity: 'HIGH',
    title: 'Speed Violation',
    message: 'Vehicle VEH-012 exceeded speed limit by 15 mph',
    vehicleId: 'VEH-012',
    location: 'Highway 101, CA',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    acknowledged: false,
  },
];

const severityConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bgColor: string }> = {
  LOW: { icon: Info, color: 'text-blue-600', bgColor: 'bg-blue-100' },
  MEDIUM: { icon: AlertTriangle, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  HIGH: { icon: AlertCircle, color: 'text-orange-600', bgColor: 'bg-orange-100' },
  CRITICAL: { icon: AlertOctagon, color: 'text-red-600', bgColor: 'bg-red-100' },
};

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  ROUTE_DEVIATION: MapPin,
  DELAY: Clock,
  DOCUMENT_EXPIRY: Info,
  GEOFENCE_ENTRY: MapPin,
  SPEED_VIOLATION: Truck,
};

export function AlertsPanel() {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);

  const handleAcknowledgeAll = () => {
    setAlerts(alerts.map(alert => ({ ...alert, acknowledged: true })));
    toast.success('All alerts acknowledged');
  };

  const handleAcknowledge = (alertId: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
    toast.success('Alert acknowledged');
  };

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <Card className="col-span-full lg:col-span-4">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            Active Alerts
            {unacknowledgedCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unacknowledgedCount} Unread
              </Badge>
            )}
          </CardTitle>
          <CardDescription>Recent alerts requiring attention</CardDescription>
        </div>
        {unacknowledgedCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleAcknowledgeAll}>
            Acknowledge All
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          <div className="space-y-3">
            {alerts.map((alert) => {
              const config = severityConfig[alert.severity];
              const TypeIcon = typeIcons[alert.type] || AlertTriangle;
              const SeverityIcon = config.icon;
              
              return (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border ${
                    alert.acknowledged 
                      ? 'border-border bg-muted/30' 
                      : 'border-l-4 border-l-orange-500 bg-orange-50/50 dark:bg-orange-900/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${config.bgColor}`}>
                      <SeverityIcon className={`h-4 w-4 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{alert.title}</span>
                        <Badge variant="outline" className={`text-xs ${config.bgColor} ${config.color}`}>
                          {alert.severity}
                        </Badge>
                        {alert.acknowledged && (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {alert.message}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        {alert.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {alert.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(alert.createdAt, { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    {!alert.acknowledged && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-7 text-xs"
                        onClick={() => handleAcknowledge(alert.id)}
                      >
                        Acknowledge
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
