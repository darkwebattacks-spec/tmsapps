'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { ShipmentChart } from '@/components/dashboard/shipment-chart';
import { RecentShipments } from '@/components/dashboard/recent-shipments';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { TrackingMap } from '@/components/dashboard/tracking-map';
import { ShipmentTable } from '@/components/shipments/shipment-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Package, 
  Store, 
  Car
} from 'lucide-react';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s an overview of your logistics operations.
        </p>
      </div>

      {/* Stats Cards */}
      <StatsCards />

      {/* Charts and Tables */}
      <div className="grid gap-6 lg:grid-cols-12">
        <ShipmentChart />
        <RecentShipments />
      </div>

      {/* Tracking and Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <TrackingMap />
        <AlertsPanel />
      </div>

      {/* Quick Access Sections */}
      <div className="space-y-6">
        <Tabs defaultValue="shipments" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="shipments">
              <Package className="mr-2 h-4 w-4" />
              Shipments
            </TabsTrigger>
            <TabsTrigger value="marketplace">
              <Store className="mr-2 h-4 w-4" />
              Marketplace
            </TabsTrigger>
            <TabsTrigger value="fleet">
              <Car className="mr-2 h-4 w-4" />
              Fleet
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="shipments">
            <ShipmentTable />
          </TabsContent>
          
          <TabsContent value="marketplace">
            <div className="rounded-lg border border-dashed border-muted-foreground/25 p-12 text-center">
              <Store className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">Freight Marketplace</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Browse available loads and manage bids
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="fleet">
            <div className="rounded-lg border border-dashed border-muted-foreground/25 p-12 text-center">
              <Car className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">Fleet Management</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Manage vehicles, drivers, and maintenance
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default AdminDashboard;
