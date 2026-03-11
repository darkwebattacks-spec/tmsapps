'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  TrendingUp,
  TrendingDown,
  Package,
  Truck,
  DollarSign,
  Users,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  FileDown
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface AnalyticsData {
  shipments: {
    total: number;
    byStatus: Record<string, number>;
    growth: number;
  };
  trips: {
    total: number;
    completed: number;
    avgDuration: number;
  };
  revenue: {
    total: number;
    pending: number;
    growth: number;
  };
  vendors: {
    total: number;
    active: number;
    avgRating: number;
  };
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/analytics/dashboard');
      if (response.ok) {
        const result = await response.json();
        setData({
          shipments: {
            total: result.stats?.totalShipments || 0,
            byStatus: result.shipmentByStatus || {},
            growth: 12.5,
          },
          trips: {
            total: result.stats?.activeTrips || 0,
            completed: 0,
            avgDuration: 4.5,
          },
          revenue: {
            total: result.stats?.monthlyRevenue || 0,
            pending: 0,
            growth: 8.3,
          },
          vendors: {
            total: result.stats?.activeVehicles || 0,
            active: result.stats?.activeVehicles || 0,
            avgRating: 4.5,
          },
        });
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground">
              Comprehensive insights into your logistics operations
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Calendar className="mr-2 h-4 w-4" />
              Last 30 Days
            </Button>
            <Button variant="outline" size="sm">
              <FileDown className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Shipments</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.shipments.total || 0}</div>
              <div className="flex items-center text-xs text-green-600">
                <ArrowUpRight className="h-3 w-3" />
                +{data?.shipments.growth || 0}% from last month
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Trips</CardTitle>
              <Truck className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.trips.total || 0}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                Avg duration: {data?.trips.avgDuration || 0} hours
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(data?.revenue.total || 0).toLocaleString()}</div>
              <div className="flex items-center text-xs text-green-600">
                <ArrowUpRight className="h-3 w-3" />
                +{data?.revenue.growth || 0}% from last month
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Vendors</CardTitle>
              <Users className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.vendors.total || 0}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                Avg rating: {data?.vendors.avgRating || 0}/5.0
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="shipments">Shipments</TabsTrigger>
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Shipment Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Shipment Status Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex h-48 items-center justify-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(data?.shipments.byStatus || {}).map(([status, count]) => (
                        <div key={status} className="flex items-center justify-between">
                          <span className="text-sm">{status.replace(/_/g, ' ')}</span>
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-24 rounded-full bg-muted overflow-hidden">
                              <div 
                                className="h-full bg-primary rounded-full" 
                                style={{ width: `${(count / (data?.shipments.total || 1)) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium w-8 text-right">{count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Key Performance Indicators
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">On-Time Delivery Rate</p>
                        <p className="text-xs text-muted-foreground">Last 30 days</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">94.5%</p>
                        <p className="text-xs text-green-600 flex items-center justify-end gap-1">
                          <ArrowUpRight className="h-3 w-3" />
                          +2.3%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">Average Delivery Time</p>
                        <p className="text-xs text-muted-foreground">Hours per trip</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">4.2h</p>
                        <p className="text-xs text-green-600 flex items-center justify-end gap-1">
                          <ArrowDownRight className="h-3 w-3" />
                          -0.5h
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">Cost Per Mile</p>
                        <p className="text-xs text-muted-foreground">Average</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">$2.45</p>
                        <p className="text-xs text-red-600 flex items-center justify-end gap-1">
                          <ArrowUpRight className="h-3 w-3" />
                          +$0.12
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">Fleet Utilization</p>
                        <p className="text-xs text-muted-foreground">Current</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">78.3%</p>
                        <p className="text-xs text-green-600 flex items-center justify-end gap-1">
                          <ArrowUpRight className="h-3 w-3" />
                          +5.1%
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="shipments">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Package className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Shipment Analytics</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Detailed shipment analytics and trends
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="financial">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <DollarSign className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Financial Analytics</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Revenue, costs, and profitability analysis
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="performance">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Performance Metrics</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Operational performance and efficiency metrics
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
