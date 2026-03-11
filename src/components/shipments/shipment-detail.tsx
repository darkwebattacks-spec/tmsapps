'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { MapPin, Package, Calendar, Clock, User, Phone, Mail, AlertTriangle, Thermometer, Shield, Weight, Box } from 'lucide-react';
import { formatDate } from '@/lib/helpers';
import { getShipmentStatusConfig } from '@/lib/helpers';

interface Shipment {
  id: string;
  shipmentNumber: string;
  status: string;
  priority: string;
  description?: string;
  specialInstructions?: string;
  totalWeight?: number;
  totalVolume?: number;
  totalPieces?: number;
  value?: number;
  currency: string;
  hazardous: boolean;
  hazardousDetails?: string;
  insuranceRequired: boolean;
  pickupDate?: Date;
  deliveryDate?: Date;
  stops?: Array<{
    sequence: number;
    type: string;
    locationName?: string;
    address: string;
    city: string;
    state: string;
    postalCode?: string;
    contactName?: string;
    contactPhone?: string;
    plannedDate?: Date;
    status: string;
  }>;
  items?: Array<{
    description: string;
    quantity: number;
    weight?: number;
    isFragile?: boolean;
    isHazardous?: boolean;
  }>;
}

interface ShipmentDetailProps {
  shipment: Shipment;
}

export function ShipmentDetail({ shipment }: ShipmentDetailProps) {
  const statusConfig = getShipmentStatusConfig(shipment.status);
  const pickupStop = shipment.stops?.find(s => s.type === 'PICKUP');
  const deliveryStop = shipment.stops?.find(s => s.type === 'DELIVERY');

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Info */}
      <div className="lg:col-span-2 space-y-6">
        {/* Status Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Shipment Status</CardTitle>
              <Badge 
                variant="outline"
                className={
                  statusConfig.color === 'success' ? 'bg-green-100 text-green-800 border-green-200' :
                  statusConfig.color === 'primary' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                  statusConfig.color === 'warning' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                  statusConfig.color === 'destructive' ? 'bg-red-100 text-red-800 border-red-200' :
                  'bg-gray-100 text-gray-800 border-gray-200'
                }
              >
                {statusConfig.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Priority</p>
                <Badge variant="outline">{shipment.priority}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Weight</p>
                <p className="font-medium">{shipment.totalWeight ? `${shipment.totalWeight} kg` : '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Pieces</p>
                <p className="font-medium">{shipment.totalPieces || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Value</p>
                <p className="font-medium">
                  {shipment.value ? `${shipment.currency} ${shipment.value.toLocaleString()}` : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Route Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Route Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Pickup */}
            {pickupStop && (
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <div className="flex-1 w-0.5 bg-border" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      Pickup
                    </Badge>
                    {pickupStop.plannedDate && (
                      <span className="text-sm text-muted-foreground">
                        {formatDate(pickupStop.plannedDate, 'MMM dd, yyyy')}
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{pickupStop.locationName || pickupStop.address}</p>
                  <p className="text-sm text-muted-foreground">
                    {pickupStop.address}, {pickupStop.city}, {pickupStop.state} {pickupStop.postalCode}
                  </p>
                  {pickupStop.contactName && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      {pickupStop.contactName}
                      {pickupStop.contactPhone && (
                        <>
                          <span>•</span>
                          <Phone className="h-4 w-4" />
                          {pickupStop.contactPhone}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Delivery */}
            {deliveryStop && (
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                      Delivery
                    </Badge>
                    {deliveryStop.plannedDate && (
                      <span className="text-sm text-muted-foreground">
                        {formatDate(deliveryStop.plannedDate, 'MMM dd, yyyy')}
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{deliveryStop.locationName || deliveryStop.address}</p>
                  <p className="text-sm text-muted-foreground">
                    {deliveryStop.address}, {deliveryStop.city}, {deliveryStop.state} {deliveryStop.postalCode}
                  </p>
                  {deliveryStop.contactName && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      {deliveryStop.contactName}
                      {deliveryStop.contactPhone && (
                        <>
                          <span>•</span>
                          <Phone className="h-4 w-4" />
                          {deliveryStop.contactPhone}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Items Card */}
        {shipment.items && shipment.items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                Cargo Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {shipment.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                        <Box className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{item.description}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity}
                          {item.weight && ` • ${item.weight} kg`}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {item.isFragile && (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Fragile</Badge>
                      )}
                      {item.isHazardous && (
                        <Badge variant="outline" className="bg-red-50 text-red-700">Hazardous</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Special Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Special Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {shipment.hazardous && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 dark:bg-orange-950">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="font-medium text-orange-700 dark:text-orange-300">Hazardous Material</p>
                  {shipment.hazardousDetails && (
                    <p className="text-sm text-orange-600 dark:text-orange-400">{shipment.hazardousDetails}</p>
                  )}
                </div>
              </div>
            )}
            {shipment.insuranceRequired && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
                <Shield className="h-5 w-5 text-blue-500" />
                <p className="font-medium text-blue-700 dark:text-blue-300">Insurance Required</p>
              </div>
            )}
            {!shipment.hazardous && !shipment.insuranceRequired && (
              <p className="text-sm text-muted-foreground">No special requirements</p>
            )}
          </CardContent>
        </Card>

        {/* Description */}
        {shipment.description && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{shipment.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Special Instructions */}
        {shipment.specialInstructions && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Special Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{shipment.specialInstructions}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
