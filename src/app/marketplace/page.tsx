'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { LoadOfferList } from '@/components/marketplace/load-offer-list';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { toast } from 'sonner';
import { 
  Plus, 
  Store, 
  Clock, 
  CheckCircle2,
  TrendingUp,
  Gavel,
  Loader2
} from 'lucide-react';
import { useEffect, useState as useReactState } from 'react';

export default function MarketplacePage() {
  const [stats, setStats] = useState({
    open: 0,
    awarded: 0,
    pendingBids: 0,
  });
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pickupLocation: '',
    pickupCity: '',
    pickupState: '',
    deliveryLocation: '',
    deliveryCity: '',
    deliveryState: '',
    pickupDate: '',
    deliveryDate: '',
    weight: '',
    baseRate: '',
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/load-offers');
      if (response.ok) {
        const data = await response.json();
        setStats({
          open: data.total || 0,
          awarded: 0,
          pendingBids: 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOffer = async () => {
    if (!formData.title || !formData.pickupCity || !formData.deliveryCity) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/load-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pickupDate: formData.pickupDate ? new Date(formData.pickupDate) : new Date(),
          deliveryDate: formData.deliveryDate ? new Date(formData.deliveryDate) : new Date(),
          weight: formData.weight ? parseFloat(formData.weight) : null,
          baseRate: formData.baseRate ? parseFloat(formData.baseRate) : null,
          pickupCountry: 'US',
          deliveryCountry: 'US',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create load offer');
      }

      toast.success('Load offer created successfully');
      setCreateDialogOpen(false);
      setRefreshKey(prev => prev + 1);
      fetchStats();
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        pickupLocation: '',
        pickupCity: '',
        pickupState: '',
        deliveryLocation: '',
        deliveryCity: '',
        deliveryState: '',
        pickupDate: '',
        deliveryDate: '',
        weight: '',
        baseRate: '',
      });
    } catch {
      toast.error('Failed to create load offer');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Freight Marketplace</h1>
            <p className="text-muted-foreground">
              Browse available loads, submit bids, and manage your freight operations
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Load Offer
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Open Loads</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.open}</div>
              <p className="text-xs text-muted-foreground">Available for bidding</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Bids</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingBids}</div>
              <p className="text-xs text-muted-foreground">Awaiting response</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Awarded</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.awarded}</div>
              <p className="text-xs text-muted-foreground">Successfully awarded</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">--%</div>
              <p className="text-xs text-muted-foreground">Bid success rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Marketplace Tabs */}
        <Tabs defaultValue="open" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="open">
              <Store className="mr-2 h-4 w-4" />
              Open Loads
            </TabsTrigger>
            <TabsTrigger value="my-bids">
              <Gavel className="mr-2 h-4 w-4" />
              My Bids
            </TabsTrigger>
            <TabsTrigger value="awarded">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Awarded
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="open">
            <LoadOfferList key={refreshKey} />
          </TabsContent>
          
          <TabsContent value="my-bids">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Gavel className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Your Bids</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  View and manage your submitted bids
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="awarded">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Awarded Loads</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Loads that have been awarded to you
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Load Offer Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Load Offer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Full Truckload - Los Angeles to New York"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Additional details about the load..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Pickup Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pickupLocation">Location</Label>
                  <Input
                    id="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={(e) => setFormData(prev => ({ ...prev, pickupLocation: e.target.value }))}
                    placeholder="Address or facility name"
                  />
                </div>
                <div>
                  <Label htmlFor="pickupCity">City *</Label>
                  <Input
                    id="pickupCity"
                    value={formData.pickupCity}
                    onChange={(e) => setFormData(prev => ({ ...prev, pickupCity: e.target.value }))}
                    placeholder="Los Angeles"
                  />
                </div>
                <div>
                  <Label htmlFor="pickupState">State</Label>
                  <Input
                    id="pickupState"
                    value={formData.pickupState}
                    onChange={(e) => setFormData(prev => ({ ...prev, pickupState: e.target.value }))}
                    placeholder="CA"
                  />
                </div>
                <div>
                  <Label htmlFor="pickupDate">Pickup Date</Label>
                  <Input
                    id="pickupDate"
                    type="date"
                    value={formData.pickupDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, pickupDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Delivery Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="deliveryLocation">Location</Label>
                  <Input
                    id="deliveryLocation"
                    value={formData.deliveryLocation}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryLocation: e.target.value }))}
                    placeholder="Address or facility name"
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryCity">City *</Label>
                  <Input
                    id="deliveryCity"
                    value={formData.deliveryCity}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryCity: e.target.value }))}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryState">State</Label>
                  <Input
                    id="deliveryState"
                    value={formData.deliveryState}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryState: e.target.value }))}
                    placeholder="NY"
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryDate">Delivery Date</Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    value={formData.deliveryDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, deliveryDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Load Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                    placeholder="1000"
                  />
                </div>
                <div>
                  <Label htmlFor="baseRate">Base Rate ($)</Label>
                  <Input
                    id="baseRate"
                    type="number"
                    value={formData.baseRate}
                    onChange={(e) => setFormData(prev => ({ ...prev, baseRate: e.target.value }))}
                    placeholder="2500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateOffer} disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Offer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
