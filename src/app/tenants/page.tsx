'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Building2, Plus, Settings, Users, Loader2 } from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  code: string;
  priceMonthly: number;
  maxUsers: number;
  maxShipments: number;
  maxVehicles: number;
  maxDrivers: number;
}

interface Tenant {
  id: string;
  name: string;
  slug: string;
  customDomain: string | null;
  status: 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED';
  planId: string;
  billingEmail: string | null;
  taxId: string | null;
  currency: string;
  timezone: string;
  locale: string;
  logoUrl: string | null;
  primaryColor: string | null;
  trialEndsAt: string | null;
  createdAt: string;
  plan?: SubscriptionPlan;
  _count?: {
    users: number;
    shipments: number;
    vendors: number;
    vehicles: number;
    drivers: number;
  };
}

const STATUS_COLORS = {
  TRIAL: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  ACTIVE: 'bg-green-500/10 text-green-600 border-green-500/20',
  SUSPENDED: 'bg-red-500/10 text-red-600 border-red-500/20',
  CANCELLED: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
};

const TIMEZONES = [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Shanghai',
  'Asia/Singapore', 'Australia/Sydney'
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'AUD', 'CAD'];

export default function TenantsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();
  
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  
  // Add tenant form
  const [addForm, setAddForm] = useState({
    name: '',
    slug: '',
    customDomain: '',
    planId: '',
    billingEmail: '',
    taxId: '',
    currency: 'USD',
    timezone: 'UTC',
    locale: 'en',
  });
  
  // Edit tenant form
  const [editForm, setEditForm] = useState({
    name: '',
    customDomain: '',
    billingEmail: '',
    taxId: '',
    currency: 'USD',
    timezone: 'UTC',
    locale: 'en',
    status: 'TRIAL' as Tenant['status'],
    planId: '',
  });

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && userRole !== 'SUPER_ADMIN') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  useEffect(() => {
    if (isAuthenticated && userRole === 'SUPER_ADMIN') {
      fetchTenants();
      fetchPlans();
    }
  }, [isAuthenticated, userRole]);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tenants');
      const result = await response.json();
      
      if (result.success) {
        setTenants(result.data?.data || result.data || []);
      } else {
        setError(result.error || 'Failed to fetch tenants');
      }
    } catch (err) {
      console.error('Failed to fetch tenants:', err);
      setError('Failed to fetch tenants');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      // Try to fetch plans from a dedicated endpoint
      const response = await fetch('/api/subscription-plans');
      if (response.ok) {
        const result = await response.json();
        setPlans(result.data || result || []);
      } else {
        // Fallback: create mock plans if no endpoint exists
        setPlans([
          { id: 'plan-starter', name: 'Starter', code: 'STARTER', priceMonthly: 99, maxUsers: 5, maxShipments: 100, maxVehicles: 5, maxDrivers: 5 },
          { id: 'plan-professional', name: 'Professional', code: 'PROFESSIONAL', priceMonthly: 299, maxUsers: 20, maxShipments: 500, maxVehicles: 20, maxDrivers: 20 },
          { id: 'plan-enterprise', name: 'Enterprise', code: 'ENTERPRISE', priceMonthly: 999, maxUsers: 100, maxShipments: 5000, maxVehicles: 100, maxDrivers: 100 },
        ]);
      }
    } catch (err) {
      console.error('Failed to fetch plans:', err);
      // Fallback plans
      setPlans([
        { id: 'plan-starter', name: 'Starter', code: 'STARTER', priceMonthly: 99, maxUsers: 5, maxShipments: 100, maxVehicles: 5, maxDrivers: 5 },
        { id: 'plan-professional', name: 'Professional', code: 'PROFESSIONAL', priceMonthly: 299, maxUsers: 20, maxShipments: 500, maxVehicles: 20, maxDrivers: 20 },
        { id: 'plan-enterprise', name: 'Enterprise', code: 'ENTERPRISE', priceMonthly: 999, maxUsers: 100, maxShipments: 5000, maxVehicles: 100, maxDrivers: 100 },
      ]);
    }
  };

  const handleAddTenant = () => {
    setAddForm({
      name: '',
      slug: '',
      customDomain: '',
      planId: plans[0]?.id || '',
      billingEmail: '',
      taxId: '',
      currency: 'USD',
      timezone: 'UTC',
      locale: 'en',
    });
    setFormError(null);
    setAddDialogOpen(true);
  };

  const handleManageTenant = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setEditForm({
      name: tenant.name,
      customDomain: tenant.customDomain || '',
      billingEmail: tenant.billingEmail || '',
      taxId: tenant.taxId || '',
      currency: tenant.currency,
      timezone: tenant.timezone,
      locale: tenant.locale,
      status: tenant.status,
      planId: tenant.planId,
    });
    setFormError(null);
    setManageDialogOpen(true);
  };

  const handleCreateTenant = async () => {
    if (!addForm.name || !addForm.slug || !addForm.planId) {
      setFormError('Name, Slug, and Plan are required');
      return;
    }

    try {
      setSaving(true);
      setFormError(null);
      
      const response = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setAddDialogOpen(false);
        fetchTenants();
      } else {
        setFormError(result.error || 'Failed to create tenant');
      }
    } catch (err) {
      console.error('Failed to create tenant:', err);
      setFormError('Failed to create tenant');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTenant = async () => {
    if (!selectedTenant) return;
    
    if (!editForm.name) {
      setFormError('Name is required');
      return;
    }

    try {
      setSaving(true);
      setFormError(null);
      
      const response = await fetch(`/api/tenants/${selectedTenant.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setManageDialogOpen(false);
        fetchTenants();
      } else {
        setFormError(result.error || 'Failed to update tenant');
      }
    } catch (err) {
      console.error('Failed to update tenant:', err);
      setFormError('Failed to update tenant');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTenant = async () => {
    if (!selectedTenant) return;
    
    if (!confirm(`Are you sure you want to delete "${selectedTenant.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setSaving(true);
      setFormError(null);
      
      const response = await fetch(`/api/tenants/${selectedTenant.id}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        setManageDialogOpen(false);
        fetchTenants();
      } else {
        setFormError(result.error || 'Failed to delete tenant');
      }
    } catch (err) {
      console.error('Failed to delete tenant:', err);
      setFormError('Failed to delete tenant');
    } finally {
      setSaving(false);
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || (userRole && userRole !== 'SUPER_ADMIN')) {
    return null;
  }

  const totalUsers = tenants.reduce((sum, t) => sum + (t._count?.users || 0), 0);
  const activeTenants = tenants.filter(t => t.status === 'ACTIVE' || t.status === 'TRIAL').length;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Tenant Management</h1>
            <p className="text-muted-foreground">Manage all platform tenants and their configurations</p>
          </div>
          <Button onClick={handleAddTenant}>
            <Plus className="mr-2 h-4 w-4" />
            Add Tenant
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tenants.length}</div>
              <p className="text-xs text-muted-foreground">{activeTenants} active</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">Across all tenants</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeTenants}</div>
              <p className="text-xs text-muted-foreground">Paid & trial plans</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tenants List</CardTitle>
            <CardDescription>All registered tenants on the platform</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : tenants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No tenants found. Click &quot;Add Tenant&quot; to create one.
              </div>
            ) : (
              <div className="space-y-4">
                {tenants.map((tenant) => (
                  <div key={tenant.id} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{tenant.name}</p>
                          <Badge variant="outline" className={STATUS_COLORS[tenant.status]}>
                            {tenant.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {tenant.slug} • {tenant.plan?.name || 'Unknown Plan'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right text-sm">
                        <p className="text-muted-foreground">
                          {tenant._count?.users || 0} users
                        </p>
                        <p className="text-muted-foreground">
                          Created {new Date(tenant.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleManageTenant(tenant)}>
                        Manage
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Tenant Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Tenant</DialogTitle>
            <DialogDescription>
              Create a new tenant on the platform. They will start with a trial period.
            </DialogDescription>
          </DialogHeader>
          
          {formError && (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={addForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setAddForm(prev => ({
                      ...prev,
                      name,
                      slug: prev.slug || generateSlug(name)
                    }));
                  }}
                  placeholder="Acme Logistics"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={addForm.slug}
                  onChange={(e) => setAddForm(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="acme-logistics"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="planId">Subscription Plan *</Label>
                <Select value={addForm.planId} onValueChange={(value) => setAddForm(prev => ({ ...prev, planId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map(plan => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} - ${plan.priceMonthly}/mo
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customDomain">Custom Domain</Label>
                <Input
                  id="customDomain"
                  value={addForm.customDomain}
                  onChange={(e) => setAddForm(prev => ({ ...prev, customDomain: e.target.value }))}
                  placeholder="logistics.acme.com"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="billingEmail">Billing Email</Label>
                <Input
                  id="billingEmail"
                  type="email"
                  value={addForm.billingEmail}
                  onChange={(e) => setAddForm(prev => ({ ...prev, billingEmail: e.target.value }))}
                  placeholder="billing@acme.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxId">Tax ID</Label>
                <Input
                  id="taxId"
                  value={addForm.taxId}
                  onChange={(e) => setAddForm(prev => ({ ...prev, taxId: e.target.value }))}
                  placeholder="US123456789"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={addForm.currency} onValueChange={(value) => setAddForm(prev => ({ ...prev, currency: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map(curr => (
                      <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={addForm.timezone} onValueChange={(value) => setAddForm(prev => ({ ...prev, timezone: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map(tz => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateTenant} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Tenant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Tenant Dialog */}
      <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Manage Tenant: {selectedTenant?.name}</DialogTitle>
            <DialogDescription>
              View and edit tenant configuration, settings, and subscription.
            </DialogDescription>
          </DialogHeader>
          
          {formError && (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
          
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="subscription">Subscription</TabsTrigger>
              <TabsTrigger value="stats">Statistics</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Company Name *</Label>
                  <Input
                    id="edit-name"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-slug">Slug</Label>
                  <Input
                    id="edit-slug"
                    value={selectedTenant?.slug || ''}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-domain">Custom Domain</Label>
                  <Input
                    id="edit-domain"
                    value={editForm.customDomain}
                    onChange={(e) => setEditForm(prev => ({ ...prev, customDomain: e.target.value }))}
                    placeholder="logistics.acme.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select value={editForm.status} onValueChange={(value: Tenant['status']) => setEditForm(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRIAL">Trial</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="SUSPENDED">Suspended</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-billingEmail">Billing Email</Label>
                  <Input
                    id="edit-billingEmail"
                    type="email"
                    value={editForm.billingEmail}
                    onChange={(e) => setEditForm(prev => ({ ...prev, billingEmail: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-taxId">Tax ID</Label>
                  <Input
                    id="edit-taxId"
                    value={editForm.taxId}
                    onChange={(e) => setEditForm(prev => ({ ...prev, taxId: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-currency">Currency</Label>
                  <Select value={editForm.currency} onValueChange={(value) => setEditForm(prev => ({ ...prev, currency: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map(curr => (
                        <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-timezone">Timezone</Label>
                  <Select value={editForm.timezone} onValueChange={(value) => setEditForm(prev => ({ ...prev, timezone: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map(tz => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="subscription" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-planId">Subscription Plan</Label>
                  <Select value={editForm.planId} onValueChange={(value) => setEditForm(prev => ({ ...prev, planId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a plan" />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map(plan => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {plan.name} - ${plan.priceMonthly}/mo
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Trial Ends At</Label>
                  <div className="p-2 rounded-md bg-muted text-sm">
                    {selectedTenant?.trialEndsAt 
                      ? new Date(selectedTenant.trialEndsAt).toLocaleDateString()
                      : 'N/A'}
                  </div>
                </div>
              </div>
              
              {selectedTenant?.plan && (
                <div className="p-4 rounded-lg border">
                  <h4 className="font-medium mb-2">Current Plan Limits</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Max Users: {selectedTenant.plan.maxUsers}</div>
                    <div>Max Shipments: {selectedTenant.plan.maxShipments}</div>
                    <div>Max Vehicles: {selectedTenant.plan.maxVehicles}</div>
                    <div>Max Drivers: {selectedTenant.plan.maxDrivers}</div>
                  </div>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="stats" className="space-y-4">
              {selectedTenant?._count && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedTenant._count.users}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Shipments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedTenant._count.shipments}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Vendors</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedTenant._count.vendors}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Vehicles</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedTenant._count.vehicles}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Drivers</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{selectedTenant._count.drivers}</div>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              <div className="text-sm text-muted-foreground">
                <p>Created: {selectedTenant?.createdAt ? new Date(selectedTenant.createdAt).toLocaleString() : 'N/A'}</p>
                <p>Tenant ID: {selectedTenant?.id}</p>
              </div>
            </TabsContent>
          </Tabs>
          
          <DialogFooter className="flex justify-between">
            <Button variant="destructive" onClick={handleDeleteTenant} disabled={saving}>
              Delete Tenant
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setManageDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateTenant} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
