'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { getLoadOfferStatusConfig, formatCurrency, formatDate, formatDistance } from '@/lib/helpers';
import {
  MapPin,
  Clock,
  Weight,
  Package,
  DollarSign,
  Calendar,
  Truck,
  Users,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import type { LoadOffer } from '@/types';

interface LoadOfferCardProps {
  loadOffer: LoadOffer;
  showActions?: boolean;
  onBid?: () => void;
}

export function LoadOfferCard({ loadOffer, showActions = true, onBid }: LoadOfferCardProps) {
  const statusConfig = getLoadOfferStatusConfig(loadOffer.status);

  const timeRemaining = loadOffer.expiresAt
    ? Math.max(0, Math.floor((new Date(loadOffer.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60)))
    : null;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{loadOffer.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
              {loadOffer.description}
            </p>
          </div>
          <Badge
            variant="outline"
            className={
              statusConfig.color === 'success' ? 'bg-green-100 text-green-800' :
              statusConfig.color === 'primary' ? 'bg-blue-100 text-blue-800' :
              statusConfig.color === 'warning' ? 'bg-yellow-100 text-yellow-800' :
              statusConfig.color === 'destructive' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }
          >
            {statusConfig.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Route */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="font-medium truncate">{loadOffer.pickupCity}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 ml-4 truncate">
              {loadOffer.pickupLocation}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
          <div className="flex-1 min-w-0 text-right">
            <div className="flex items-center justify-end gap-2">
              <span className="font-medium truncate">{loadOffer.deliveryCity}</span>
              <div className="h-2 w-2 rounded-full bg-red-500" />
            </div>
            <p className="text-xs text-muted-foreground mt-1 mr-4 truncate">
              {loadOffer.deliveryLocation}
            </p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Pickup</p>
              <p className="text-sm font-medium">{formatDate(loadOffer.pickupDate, 'MMM dd')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Delivery</p>
              <p className="text-sm font-medium">{formatDate(loadOffer.deliveryDate, 'MMM dd')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Weight className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Weight</p>
              <p className="text-sm font-medium">{loadOffer.weight ? `${loadOffer.weight} kg` : 'Any'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Pieces</p>
              <p className="text-sm font-medium">{loadOffer.pieces || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Rate */}
        <div className="flex items-center justify-between p-3 rounded-lg border border-primary/20 bg-primary/5">
          <div>
            <p className="text-xs text-muted-foreground">Base Rate</p>
            <p className="text-xl font-bold text-primary">
              {formatCurrency(loadOffer.baseRate || 0, loadOffer.currency)}
            </p>
          </div>
          {loadOffer.distance && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Distance</p>
              <p className="text-sm font-medium">{formatDistance(loadOffer.distance)}</p>
            </div>
          )}
        </div>

        {/* Bids */}
        {loadOffer.bids && loadOffer.bids.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Bids Received</span>
              <span className="font-medium">{loadOffer.bids.length}</span>
            </div>
            <Progress value={(loadOffer.bids.length / 10) * 100} className="h-2" />
          </div>
        )}

        {/* Time Remaining */}
        {timeRemaining !== null && loadOffer.status === 'OPEN' && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-orange-500" />
            <span className={timeRemaining < 24 ? 'text-orange-600 font-medium' : 'text-muted-foreground'}>
              {timeRemaining < 1 
                ? 'Expires soon' 
                : `${timeRemaining}h remaining`}
            </span>
          </div>
        )}

        {/* Actions */}
        {showActions && loadOffer.status === 'OPEN' && (
          <div className="flex gap-2 pt-2">
            <Button className="flex-1" onClick={onBid}>
              Submit Bid
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/marketplace/${loadOffer.id}`}>
                Details
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
