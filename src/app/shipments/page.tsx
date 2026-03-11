'use client';

import { useState, useRef } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { ShipmentTable } from '@/components/shipments/shipment-table';
import { Button } from '@/components/ui/button';
import { Plus, FileDown, FileUp, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ShipmentForm } from '@/components/shipments/shipment-form';
import { toast } from 'sonner';

export default function ShipmentsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateShipment = async (data: unknown) => {
    try {
      const response = await fetch('/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create shipment');
      }

      toast.success('Shipment created successfully');
      setIsDialogOpen(false);
      setRefreshKey(prev => prev + 1);
    } catch {
      toast.error('Failed to create shipment');
    }
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      
      // Parse CSV and create shipments
      const shipments = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length >= 2) {
          shipments.push({
            shipmentNumber: values[0]?.trim() || `IMP-${Date.now()}-${i}`,
            status: 'DRAFT',
            description: values[1]?.trim() || '',
          });
        }
      }

      // Import shipments
      let imported = 0;
      for (const shipment of shipments) {
        try {
          const response = await fetch('/api/shipments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(shipment),
          });
          if (response.ok) imported++;
        } catch {
          // Skip failed imports
        }
      }

      toast.success(`Successfully imported ${imported} shipment(s)`);
      setIsImportDialogOpen(false);
      setRefreshKey(prev => prev + 1);
    } catch {
      toast.error('Failed to import shipments. Please check the file format.');
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch('/api/shipments');
      const result = await response.json();
      
      // Handle both response formats: { data: [...] } or { data: { data: [...], pagination: {...} } }
      const shipmentData = result.data?.data || result.data || [];
      const shipments = Array.isArray(shipmentData) ? shipmentData : [];
      
      // Create CSV content
      const headers = ['Shipment #', 'Status', 'Priority', 'Origin', 'Destination', 'Pickup Date', 'Delivery Date'];
      const rows = shipments.map((s: { shipmentNumber: string; status: string; priority: string; originCity?: string; destinationCity?: string; pickupDate?: string; deliveryDate?: string }) => [
        s.shipmentNumber,
        s.status,
        s.priority,
        s.originCity || '',
        s.destinationCity || '',
        s.pickupDate || '',
        s.deliveryDate || ''
      ]);
      
      const csv = [headers.join(','), ...rows.map((r: string[]) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shipments-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast.success('Export completed');
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Shipments</h1>
            <p className="text-muted-foreground">
              Manage and track all your shipments in one place
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleImport}
              disabled={importing}
            >
              {importing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileUp className="mr-2 h-4 w-4" />
              )}
              Import
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <FileDown className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New Shipment
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Shipment</DialogTitle>
                </DialogHeader>
                <ShipmentForm 
                  onSubmit={handleCreateShipment}
                  onCancel={() => setIsDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Shipment Table */}
        <ShipmentTable key={refreshKey} />
      </div>
    </MainLayout>
  );
}
