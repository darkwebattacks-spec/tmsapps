'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Car, 
  Truck, 
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Fuel,
  Loader2,
  Pencil,
  Eye
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface Vehicle {
  id: string;
  registrationNo: string;
  make?: string;
  model?: string;
  year?: number;
  status: string;
  fuelType?: string;
  capacity?: number;
  volumeCapacity?: number;
  vin?: string;
  color?: string;
  gpsDeviceId?: string;
  notes?: string;
  vendor?: { id: string; companyName: string } | null;
  vehicleType?: { id: string; name: string } | null;
  fleet?: { id: string; name: string } | null;
}

interface VehicleType {
  id: string;
  name: string;
  code: string;
}

const VEHICLE_STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  ACTIVE: { label: 'Active', variant: 'default' },
  INACTIVE: { label: 'Inactive', variant: 'secondary' },
  MAINTENANCE: { label: 'Maintenance', variant: 'outline' },
  OUT_OF_SERVICE: { label: 'Out of Service', variant: 'destructive' },
};

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    maintenance: 0,
    inactive: 0,
  });
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    registrationNo: '',
    make: '',
    model: '',
    year: '',
    vehicleTypeId: '',
    capacity: '',
    fuelType: 'DIESEL',
    status: 'ACTIVE',
    notes: '',
  });

  useEffect(() => {
    fetchVehicles();
    fetchVehicleTypes();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await fetch('/api/vehicles');
      if (response.ok) {
        const result = await response.json();
        const vehicleList = result.data?.data || result.data || result.vehicles || [];
        setVehicles(vehicleList);
        setStats({
          total: vehicleList.length,
          active: vehicleList.filter((v: Vehicle) => v.status === 'ACTIVE').length,
          maintenance: vehicleList.filter((v: Vehicle) => v.status === 'MAINTENANCE').length,
          inactive: vehicleList.filter((v: Vehicle) => v.status !== 'ACTIVE' && v.status !== 'MAINTENANCE').length,
        });
      } else {
        console.error('Failed to fetch vehicles:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Failed to fetch vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicleTypes = async () => {
    try {
      const response = await fetch('/api/vehicles/types');
      if (response.ok) {
        const result = await response.json();
        const typesData = result.data?.data || result.data || [];
        setVehicleTypes(Array.isArray(typesData) ? typesData : []);
      }
    } catch {
      // Ignore - vehicle types endpoint may not exist
    }
  };

  const handleCreateVehicle = async () => {
    if (!formData.registrationNo) {
      toast.error('Registration number is required');
      return;
    }

    setSubmitting(true);
    try {
      const tenantRes = await fetch('/api/tenants?slug=demo');
      const tenantData = await tenantRes.json();
      const tenantId = tenantData.data?.[0]?.id;

      const response = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tenantId,
          year: formData.year ? parseInt(formData.year) : undefined,
          capacity: formData.capacity ? parseFloat(formData.capacity) : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create vehicle');
      }

      toast.success('Vehicle created successfully');
      setCreateDialogOpen(false);
      fetchVehicles();
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateVehicle = async () => {
    if (!selectedVehicle) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/vehicles/${selectedVehicle.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationNo: formData.registrationNo,
          make: formData.make,
          model: formData.model,
          year: formData.year ? parseInt(formData.year) : undefined,
          vehicleTypeId: formData.vehicleTypeId || undefined,
          capacity: formData.capacity ? parseFloat(formData.capacity) : undefined,
          fuelType: formData.fuelType,
          status: formData.status,
          notes: formData.notes,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update vehicle');
      }

      toast.success('Vehicle updated successfully');
      setEditDialogOpen(false);
      fetchVehicles();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setViewDialogOpen(true);
  };

  const handleEdit = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setFormData({
      registrationNo: vehicle.registrationNo,
      make: vehicle.make || '',
      model: vehicle.model || '',
      year: vehicle.year?.toString() || '',
      vehicleTypeId: vehicle.vehicleType?.id || '',
      capacity: vehicle.capacity?.toString() || '',
      fuelType: vehicle.fuelType || 'DIESEL',
      status: vehicle.status,
      notes: vehicle.notes || '',
    });
    setEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      registrationNo: '',
      make: '',
      model: '',
      year: '',
      vehicleTypeId: '',
      capacity: '',
      fuelType: 'DIESEL',
      status: 'ACTIVE',
      notes: '',
    });
  };

  const getStatusBadge = (status: string) => {
    const config = VEHICLE_STATUS_CONFIG[status] || { label: status, variant: 'secondary' as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Fleet Management</h1>
            <p className="text-muted-foreground">
              Manage vehicles, maintenance schedules, and driver assignments
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Wrench className="mr-2 h-4 w-4" />
              Maintenance
            </Button>
            <Button size="sm" onClick={() => { resetForm(); setCreateDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Vehicle
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">In Maintenance</CardTitle>
              <Wrench className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.maintenance}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Inactive</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inactive}</div>
            </CardContent>
          </Card>
        </div>

        {/* Vehicles List */}
        <Card>
          <CardHeader>
            <CardTitle>All Vehicles</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : vehicles.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Truck className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No vehicles found</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add your first vehicle to get started
                </p>
                <Button className="mt-4" onClick={() => { resetForm(); setCreateDialogOpen(true); }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Vehicle
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{vehicle.registrationNo}</span>
                          {getStatusBadge(vehicle.status)}
                        </div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {vehicle.make} {vehicle.model} {vehicle.year || ''} 
                        </div>
                        <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                          {vehicle.vehicleType && (
                            <span>Type: {vehicle.vehicleType.name}</span>
                          )}
                          {vehicle.capacity && (
                            <span>Max: {vehicle.capacity.toLocaleString()} kg</span>
                          )}
                          {vehicle.fuelType && (
                            <span className="flex items-center gap-1">
                              <Fuel className="h-3 w-3" />
                              {vehicle.fuelType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleViewDetails(vehicle)}>
                        <Eye className="mr-1 h-4 w-4" />
                        View Details
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEdit(vehicle)}>
                        <Pencil className="mr-1 h-4 w-4" />
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Vehicle Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Vehicle Details</DialogTitle>
          </DialogHeader>
          {selectedVehicle && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Truck className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-semibold">{selectedVehicle.registrationNo}</span>
                    {getStatusBadge(selectedVehicle.status)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Vehicle Type</Label>
                  <p className="font-medium">{selectedVehicle.vehicleType?.name || 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Vendor</Label>
                  <p className="font-medium">{selectedVehicle.vendor?.companyName || 'Not assigned'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Fleet</Label>
                  <p className="font-medium">{selectedVehicle.fleet?.name || 'Not assigned'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Fuel Type</Label>
                  <p className="font-medium">{selectedVehicle.fuelType || 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Capacity</Label>
                  <p className="font-medium">{selectedVehicle.capacity ? `${selectedVehicle.capacity.toLocaleString()} kg` : 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Volume Capacity</Label>
                  <p className="font-medium">{selectedVehicle.volumeCapacity ? `${selectedVehicle.volumeCapacity.toLocaleString()} m³` : 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">VIN</Label>
                  <p className="font-medium font-mono text-sm">{selectedVehicle.vin || 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Color</Label>
                  <p className="font-medium">{selectedVehicle.color || 'Not specified'}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">GPS Device ID</Label>
                  <p className="font-medium font-mono text-sm">{selectedVehicle.gpsDeviceId || 'Not installed'}</p>
                </div>
              </div>

              {selectedVehicle.notes && (
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Notes</Label>
                  <p className="text-sm">{selectedVehicle.notes}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => { setViewDialogOpen(false); handleEdit(selectedVehicle); }}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Vehicle
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Vehicle Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Vehicle</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-registrationNo">Registration Number *</Label>
                <Input
                  id="edit-registrationNo"
                  value={formData.registrationNo}
                  onChange={(e) => setFormData(prev => ({ ...prev, registrationNo: e.target.value }))}
                  placeholder="ABC-1234"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-vehicleTypeId">Vehicle Type</Label>
                <Select 
                  value={formData.vehicleTypeId} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, vehicleTypeId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicleTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-make">Make</Label>
                <Input
                  id="edit-make"
                  value={formData.make}
                  onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value }))}
                  placeholder="Volvo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-model">Model</Label>
                <Input
                  id="edit-model"
                  value={formData.model}
                  onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  placeholder="VNL 760"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-year">Year</Label>
                <Input
                  id="edit-year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
                  placeholder="2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-capacity">Capacity (kg)</Label>
                <Input
                  id="edit-capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                  placeholder="24000"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-fuelType">Fuel Type</Label>
                <Select 
                  value={formData.fuelType} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, fuelType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select fuel type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DIESEL">Diesel</SelectItem>
                    <SelectItem value="GASOLINE">Gasoline</SelectItem>
                    <SelectItem value="ELECTRIC">Electric</SelectItem>
                    <SelectItem value="HYBRID">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="OUT_OF_SERVICE">Out of Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional notes..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateVehicle} disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Vehicle Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Vehicle</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="registrationNo">Registration Number *</Label>
                <Input
                  id="registrationNo"
                  value={formData.registrationNo}
                  onChange={(e) => setFormData(prev => ({ ...prev, registrationNo: e.target.value }))}
                  placeholder="ABC-1234"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vehicleTypeId">Vehicle Type</Label>
                <Select 
                  value={formData.vehicleTypeId} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, vehicleTypeId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicleTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="make">Make</Label>
                <Input
                  id="make"
                  value={formData.make}
                  onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value }))}
                  placeholder="Volvo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  placeholder="VNL 760"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
                  placeholder="2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity (kg)</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                  placeholder="24000"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fuelType">Fuel Type</Label>
              <Select 
                value={formData.fuelType} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, fuelType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select fuel type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DIESEL">Diesel</SelectItem>
                  <SelectItem value="GASOLINE">Gasoline</SelectItem>
                  <SelectItem value="ELECTRIC">Electric</SelectItem>
                  <SelectItem value="HYBRID">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateVehicle} disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Vehicle
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
