'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { ShipmentChart } from '@/components/dashboard/shipment-chart';
import { RecentShipments } from '@/components/dashboard/recent-shipments';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { TrackingMap } from '@/components/dashboard/tracking-map';
import { ShipmentTable } from '@/components/shipments/shipment-table';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState } from '@/components/ui/empty-state';
import { 
  Package, 
  Truck, 
  Store, 
  Car,
} from 'lucide-react';

export default function DashboardPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <PageHeader 
          title="Dashboard" 
          description="Welcome back! Here's an overview of your logistics operations."
        />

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
              <EmptyState
                icon={Store}
                title="Freight Marketplace"
                description="Browse available loads and submit bids"
              />
            </TabsContent>
            
            <TabsContent value="fleet">
              <EmptyState
                icon={Car}
                title="Fleet Management"
                description="Manage vehicles, drivers, and maintenance"
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
}
