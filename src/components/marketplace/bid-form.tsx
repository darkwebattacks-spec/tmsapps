'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { formatCurrency } from '@/lib/helpers';
import { DollarSign, Truck, User, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { LoadOffer } from '@/types';

const bidSchema = z.object({
  amount: z.number().min(0, 'Amount must be positive'),
  proposedPickupTime: z.string().optional(),
  proposedDeliveryTime: z.string().optional(),
  vehicleId: z.string().optional(),
  driverId: z.string().optional(),
  notes: z.string().optional(),
});

type BidFormData = z.infer<typeof bidSchema>;

interface BidFormProps {
  loadOffer: LoadOffer;
  onSuccess?: () => void;
}

interface Vehicle {
  id: string;
  registrationNo: string;
  make?: string;
  model?: string;
}

interface Driver {
  id: string;
  firstName: string;
  lastName: string;
}

export function BidForm({ loadOffer, onSuccess }: BidFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehiclesRes, driversRes] = await Promise.all([
          fetch('/api/vehicles'),
          fetch('/api/drivers'),
        ]);
        
        if (vehiclesRes.ok) {
          const result = await vehiclesRes.json();
          // Handle both response formats
          const vehicleData = result.data?.data || result.data || [];
          setVehicles(Array.isArray(vehicleData) ? vehicleData : []);
        }
        if (driversRes.ok) {
          const result = await driversRes.json();
          // Handle both response formats
          const driverData = result.data?.data || result.data || [];
          setDrivers(Array.isArray(driverData) ? driverData : []);
        }
      } catch {
        // Use defaults if fetch fails
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const form = useForm<BidFormData>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      amount: loadOffer.baseRate || 0,
      notes: '',
    },
  });

  const onSubmit = async (data: BidFormData) => {
    setIsSubmitting(true);
    try {
      // Get tenant and vendor info
      const tenantRes = await fetch('/api/tenants?slug=demo');
      const tenantData = await tenantRes.json();
      const tenantId = tenantData.data?.[0]?.id;
      
      // Get a vendor for this tenant
      const vendorsRes = await fetch('/api/vendors');
      const vendorsData = await vendorsRes.json();
      const vendorId = vendorsData.data?.[0]?.id;

      const response = await fetch('/api/bids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loadOfferId: loadOffer.id,
          vendorId: vendorId,
          amount: data.amount,
          currency: loadOffer.currency || 'USD',
          proposedPickupTime: data.proposedPickupTime,
          proposedDeliveryTime: data.proposedDeliveryTime,
          vehicleId: data.vehicleId,
          driverId: data.driverId,
          notes: data.notes,
          tenantId: tenantId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit bid');
      }

      setSubmitted(true);
      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch {
      toast.error('Failed to submit bid');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-8 space-y-4">
        <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold">Bid Submitted!</h3>
        <p className="text-muted-foreground text-center">
          Your bid of {formatCurrency(form.getValues('amount'), loadOffer.currency)} has been
          submitted successfully. You will be notified when the shipper responds.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Load Summary */}
        <div className="p-3 rounded-lg bg-muted/50 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{loadOffer.title}</span>
            <span className="text-xs text-muted-foreground">
              Base: {formatCurrency(loadOffer.baseRate || 0, loadOffer.currency)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {loadOffer.pickupCity} → {loadOffer.deliveryCity}
          </p>
        </div>

        {/* Bid Amount */}
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Bid Amount</FormLabel>
              <FormControl>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="0.00"
                    className="pl-9"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </FormControl>
              <FormDescription>
                {loadOffer.minBidAmount && `Minimum: ${formatCurrency(loadOffer.minBidAmount, loadOffer.currency)}`}
                {loadOffer.maxBidAmount && ` • Maximum: ${formatCurrency(loadOffer.maxBidAmount, loadOffer.currency)}`}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Vehicle Selection */}
        {vehicles.length > 0 && (
          <FormField
            control={form.control}
            name="vehicleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Vehicle</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <Truck className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Choose a vehicle" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.registrationNo} {vehicle.make && `- ${vehicle.make} ${vehicle.model}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Driver Selection */}
        {drivers.length > 0 && (
          <FormField
            control={form.control}
            name="driverId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Driver</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <User className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Choose a driver" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {drivers.map((driver) => (
                      <SelectItem key={driver.id} value={driver.id}>
                        {driver.firstName} {driver.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Proposed Times */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="proposedPickupTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Proposed Pickup</FormLabel>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="proposedDeliveryTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Proposed Delivery</FormLabel>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any additional notes for the shipper..."
                  className="resize-none"
                  rows={3}
                  {...field}
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Bid
          </Button>
        </div>
      </form>
    </Form>
  );
}
