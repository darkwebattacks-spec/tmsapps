'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatDate } from '@/lib/helpers';
import { 
  ClipboardList, MapPin, DollarSign, Truck, Plus, Eye, 
  Loader2, ArrowRight, Clock, Weight, Package, Search
} from 'lucide-react';

interface LoadOffer {
  id: string;
  title: string;
  description?: string;
  pickupLocation: string;
  pickupCity: string;
  pickupState: string;
  deliveryLocation: string;
  deliveryCity: string;
  deliveryState: string;
  pickupDate: string;
  deliveryDate: string;
  baseRate?: number;
  weight?: number;
  distance?: number;
  status: string;
  currency?: string;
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

export default function LoadBoardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();
  const { toast } = useToast();
  
  const [loads, setLoads] = useState<LoadOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [bidDialogOpen, setBidDialogOpen] = useState(false);
  const [selectedLoad, setSelectedLoad] = useState<LoadOffer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  
  const [bidForm, setBidForm] = useState({
    amount: '',
    vehicleId: '',
    driverId: '',
    notes: '',
  });

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && !['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'VENDOR', 'OPERATIONS'].includes(userRole)) {
      router.push('/unauthorized');
      return;
    }
    
    fetchLoads();
    fetchVehiclesAndDrivers();
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  const fetchLoads = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/load-offers');
      if (response.ok) {
        const result = await response.json();
        const loadData = result.data?.data || result.data || [];
        setLoads(Array.isArray(loadData) ? loadData : []);
      }
    } catch (error) {
      console.error('Failed to fetch loads:', error);
      toast({
        title: 'Error',
        description: 'Failed to load available loads',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchVehiclesAndDrivers = async () => {
    try {
      const [vehiclesRes, driversRes] = await Promise.all([
        fetch('/api/vehicles'),
        fetch('/api/drivers'),
      ]);
      
      if (vehiclesRes.ok) {
        const result = await vehiclesRes.json();
        const vehicleData = result.data?.data || result.data || [];
        setVehicles(Array.isArray(vehicleData) ? vehicleData : []);
      }
      if (driversRes.ok) {
        const result = await driversRes.json();
        const driverData = result.data?.data || result.data || [];
        setDrivers(Array.isArray(driverData) ? driverData : []);
      }
    } catch {
      // Ignore - vehicles/drivers are optional
    }
  };

  const handlePlaceBid = (load: LoadOffer) => {
    setSelectedLoad(load);
    setBidForm({
      amount: load.baseRate?.toString() || '',
      vehicleId: '',
      driverId: '',
      notes: '',
    });
    setBidDialogOpen(true);
  };

  const handleSubmitBid = async () => {
    if (!selectedLoad) return;
    
    if (!bidForm.amount || parseFloat(bidForm.amount) <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid bid amount',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      // Get vendor info for the bid
      const vendorsRes = await fetch('/api/vendors');
      const vendorsData = await vendorsRes.json();
      const vendorId = vendorsData.data?.[0]?.id || vendorsData.data?.data?.[0]?.id;

      const response = await fetch('/api/bids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loadOfferId: selectedLoad.id,
          vendorId,
          amount: parseFloat(bidForm.amount),
          currency: selectedLoad.currency || 'USD',
          vehicleId: bidForm.vehicleId || undefined,
          driverId: bidForm.driverId || undefined,
          notes: bidForm.notes || undefined,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast({
          title: 'Success',
          description: 'Bid submitted successfully',
        });
        setBidDialogOpen(false);
        fetchLoads();
      } else {
        throw new Error(result.error || 'Failed to submit bid');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit bid',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredLoads = loads.filter(load => {
    if (!searchQuery) return load.status === 'OPEN';
    const query = searchQuery.toLowerCase();
    return load.status === 'OPEN' && (
      load.title.toLowerCase().includes(query) ||
      load.pickupCity.toLowerCase().includes(query) ||
      load.deliveryCity.toLowerCase().includes(query)
    );
  });

  const stats = {
    total: loads.filter(l => l.status === 'OPEN').length,
    avgRate: filteredLoads.length > 0 
      ? filteredLoads.reduce((sum, l) => sum + (l.baseRate || 0), 0) / filteredLoads.length 
      : 0,
  };

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || (userRole && !['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'VENDOR', 'OPERATIONS'].includes(userRole))) {
    return null;
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Load Board</h1>
            <p className="text-muted-foreground">Browse and bid on available loads</p>
          </div>
          <Button variant="outline" onClick={() => router.push('/marketplace')}>
            <Plus className="mr-2 h-4 w-4" />
            Post Load
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Available Loads</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Open for bidding</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Rate</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.avgRate, 'USD')}</div>
              <p className="text-xs text-muted-foreground">Per load</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">My Active Bids</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Pending response</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Won Loads</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Awarded to you</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by location, title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Loads List */}
        <Card>
          <CardHeader>
            <CardTitle>Available Loads</CardTitle>
            <CardDescription>
              {filteredLoads.length} loads available for bidding
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredLoads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Truck className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No loads available</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Check back later for new load offers
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLoads.map((load) => (
                  <div key={load.id} className="flex flex-col gap-4 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{load.title}</p>
                        <Badge variant="outline">{load.status}</Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <div className="h-2 w-2 rounded-full bg-green-500" />
                          <span>{load.pickupCity}, {load.pickupState}</span>
                        </div>
                        <ArrowRight className="h-4 w-4" />
                        <div className="flex items-center gap-1">
                          <div className="h-2 w-2 rounded-full bg-red-500" />
                          <span>{load.deliveryCity}, {load.deliveryState}</span>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Pickup: {formatDate(load.pickupDate, 'MMM dd, yyyy')}
                        </span>
                        {load.weight && (
                          <span className="flex items-center gap-1">
                            <Weight className="h-3 w-3" />
                            {load.weight} kg
                          </span>
                        )}
                        {load.distance && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {load.distance} km
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          {formatCurrency(load.baseRate || 0, load.currency)}
                        </p>
                        <p className="text-xs text-muted-foreground">Base Rate</p>
                      </div>
                      <Button onClick={() => handlePlaceBid(load)}>
                        Place Bid
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bid Dialog */}
      <Dialog open={bidDialogOpen} onOpenChange={setBidDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Bid</DialogTitle>
            <DialogDescription>
              Enter your bid details for {selectedLoad?.title}
            </DialogDescription>
          </DialogHeader>
          
          {selectedLoad && (
            <div className="space-y-4 py-4">
              {/* Load Summary */}
              <div className="p-3 rounded-lg bg-muted/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{selectedLoad.title}</span>
                  <span className="text-xs text-muted-foreground">
                    Base: {formatCurrency(selectedLoad.baseRate || 0, selectedLoad.currency)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {selectedLoad.pickupCity} → {selectedLoad.deliveryCity}
                </p>
              </div>

              {/* Bid Amount */}
              <div className="space-y-2">
                <Label htmlFor="bidAmount">Your Bid Amount *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="bidAmount"
                    type="number"
                    placeholder="0.00"
                    className="pl-10"
                    value={bidForm.amount}
                    onChange={(e) => setBidForm(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>
              </div>

              {/* Vehicle Selection */}
              {vehicles.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="vehicle">Select Vehicle</Label>
                  <Select 
                    value={bidForm.vehicleId} 
                    onValueChange={(value) => setBidForm(prev => ({ ...prev, vehicleId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a vehicle" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.registrationNo} {vehicle.make && `- ${vehicle.make} ${vehicle.model}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Driver Selection */}
              {drivers.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="driver">Select Driver</Label>
                  <Select 
                    value={bidForm.driverId} 
                    onValueChange={(value) => setBidForm(prev => ({ ...prev, driverId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {drivers.map((driver) => (
                        <SelectItem key={driver.id} value={driver.id}>
                          {driver.firstName} {driver.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any additional notes..."
                  value={bidForm.notes}
                  onChange={(e) => setBidForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setBidDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmitBid} disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Bid
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
