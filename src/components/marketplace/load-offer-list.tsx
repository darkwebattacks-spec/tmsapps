'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { LoadOfferCard } from './load-offer-card';
import { BidForm } from './bid-form';
import {
  Search,
  Truck,
  SlidersHorizontal,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { LoadOffer } from '@/types';

export function LoadOfferList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>('all');
  const [rateRange, setRateRange] = useState([0, 10000]);
  const [selectedLoad, setSelectedLoad] = useState<LoadOffer | null>(null);
  const [showBidForm, setShowBidForm] = useState(false);
  const [loads, setLoads] = useState<LoadOffer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoads();
  }, []);

  const fetchLoads = async () => {
    try {
      const response = await fetch('/api/load-offers', {
        credentials: 'include', // Important: Include cookies in the request
      });
      if (response.ok) {
        const result = await response.json();
        // Handle both response formats: { data: [...] } or { data: { data: [...], pagination: {...} } }
        const loadData = result.data?.data || result.data || [];
        // Ensure loadData is an array before setting
        setLoads(Array.isArray(loadData) ? loadData : []);
      }
    } catch {
      toast.error('Failed to load offers');
    } finally {
      setLoading(false);
    }
  };

  const filteredLoads = loads.filter((load) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        load.title.toLowerCase().includes(query) ||
        load.pickupCity.toLowerCase().includes(query) ||
        load.deliveryCity.toLowerCase().includes(query)
      );
    }
    if (load.baseRate) {
      if (load.baseRate < rateRange[0] || load.baseRate > rateRange[1]) {
        return false;
      }
    }
    return load.status === 'OPEN';
  });

  const handleBid = (load: LoadOffer) => {
    setSelectedLoad(load);
    setShowBidForm(true);
  };

  const handleBidSuccess = () => {
    setShowBidForm(false);
    fetchLoads();
    toast.success('Bid submitted successfully');
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="h-64 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by location, title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Select value={selectedVehicleType} onValueChange={setSelectedVehicleType}>
                <SelectTrigger className="w-40">
                  <Truck className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Vehicle Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="dry_van">Dry Van</SelectItem>
                  <SelectItem value="reefer">Refrigerated</SelectItem>
                  <SelectItem value="flatbed">Flatbed</SelectItem>
                  <SelectItem value="tanker">Tanker</SelectItem>
                </SelectContent>
              </Select>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">
                    <SlidersHorizontal className="mr-2 h-4 w-4" />
                    More Filters
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filter Loads</SheetTitle>
                    <SheetDescription>
                      Narrow down your search for the perfect load
                    </SheetDescription>
                  </SheetHeader>
                  <div className="space-y-6 mt-6">
                    <div className="space-y-2">
                      <Label>Rate Range</Label>
                      <div className="pt-4 px-2">
                        <Slider
                          value={rateRange}
                          onValueChange={setRateRange}
                          max={10000}
                          step={100}
                          className="w-full"
                        />
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>${rateRange[0]}</span>
                        <span>${rateRange[1]}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Pickup Date</Label>
                      <Input type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label>Origin Radius</Label>
                      <Select defaultValue="50">
                        <SelectTrigger>
                          <SelectValue placeholder="Select radius" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="25">25 miles</SelectItem>
                          <SelectItem value="50">50 miles</SelectItem>
                          <SelectItem value="100">100 miles</SelectItem>
                          <SelectItem value="200">200 miles</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button className="w-full">Apply Filters</Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredLoads.length} available loads
        </p>
        <Select defaultValue="newest">
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="rate_high">Highest Rate</SelectItem>
            <SelectItem value="rate_low">Lowest Rate</SelectItem>
            <SelectItem value="pickup_soon">Pickup Soon</SelectItem>
            <SelectItem value="distance">Distance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Load Cards */}
      {filteredLoads.length === 0 ? (
        <Card>
          <CardContent className="h-64 flex flex-col items-center justify-center text-center">
            <Truck className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold">No loads available</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Check back later for new load offers
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredLoads.map((load) => (
            <LoadOfferCard
              key={load.id}
              loadOffer={load}
              onBid={() => handleBid(load)}
            />
          ))}
        </div>
      )}

      {/* Bid Form Dialog */}
      <Dialog open={showBidForm} onOpenChange={setShowBidForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Bid</DialogTitle>
            <DialogDescription>
              Enter your bid details for {selectedLoad?.title}
            </DialogDescription>
          </DialogHeader>
          {selectedLoad && <BidForm loadOffer={selectedLoad} onSuccess={handleBidSuccess} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
