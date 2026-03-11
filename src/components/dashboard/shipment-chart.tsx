'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const shipmentData = [
  { month: 'Jan', shipments: 1865, revenue: 89000, delivered: 1720, pending: 145 },
  { month: 'Feb', shipments: 2105, revenue: 102000, delivered: 1980, pending: 125 },
  { month: 'Mar', shipments: 2340, revenue: 115000, delivered: 2190, pending: 150 },
  { month: 'Apr', shipments: 2678, revenue: 128000, delivered: 2510, pending: 168 },
  { month: 'May', shipments: 2890, revenue: 142000, delivered: 2720, pending: 170 },
  { month: 'Jun', shipments: 3120, revenue: 156000, delivered: 2950, pending: 170 },
];

const tripData = [
  { day: 'Mon', completed: 45, inProgress: 12, delayed: 3 },
  { day: 'Tue', completed: 52, inProgress: 15, delayed: 2 },
  { day: 'Wed', completed: 48, inProgress: 18, delayed: 5 },
  { day: 'Thu', completed: 61, inProgress: 14, delayed: 4 },
  { day: 'Fri', completed: 55, inProgress: 20, delayed: 6 },
  { day: 'Sat', completed: 38, inProgress: 8, delayed: 2 },
  { day: 'Sun', completed: 25, inProgress: 5, delayed: 1 },
];

const chartConfig = {
  shipments: {
    label: 'Shipments',
    color: 'hsl(var(--primary))',
  },
  revenue: {
    label: 'Revenue',
    color: 'hsl(var(--chart-1))',
  },
  delivered: {
    label: 'Delivered',
    color: 'hsl(var(--chart-2))',
  },
  pending: {
    label: 'Pending',
    color: 'hsl(var(--chart-3))',
  },
  completed: {
    label: 'Completed',
    color: 'hsl(var(--chart-4))',
  },
  inProgress: {
    label: 'In Progress',
    color: 'hsl(var(--chart-5))',
  },
  delayed: {
    label: 'Delayed',
    color: 'hsl(var(--destructive))',
  },
} satisfies ChartConfig;

export function ShipmentChart() {
  return (
    <Card className="col-span-full lg:col-span-8">
      <CardHeader>
        <CardTitle>Shipment Analytics</CardTitle>
        <CardDescription>Monthly shipment and revenue trends</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="shipments" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="shipments">Shipments</TabsTrigger>
            <TabsTrigger value="trips">Trips</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
          </TabsList>
          
          <TabsContent value="shipments">
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <AreaChart data={shipmentData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="delivered"
                  stackId="1"
                  stroke="var(--color-delivered)"
                  fill="var(--color-delivered)"
                  fillOpacity={0.6}
                  name="Delivered"
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  stackId="1"
                  stroke="var(--color-pending)"
                  fill="var(--color-pending)"
                  fillOpacity={0.6}
                  name="Pending"
                />
              </AreaChart>
            </ChartContainer>
          </TabsContent>
          
          <TabsContent value="trips">
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <BarChart data={tripData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="day" className="text-xs" />
                <YAxis className="text-xs" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="completed" fill="var(--color-completed)" name="Completed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="inProgress" fill="var(--color-inProgress)" name="In Progress" radius={[4, 4, 0, 0]} />
                <Bar dataKey="delayed" fill="var(--color-delayed)" name="Delayed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </TabsContent>
          
          <TabsContent value="revenue">
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <AreaChart data={shipmentData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(value) => `$${value / 1000}k`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--color-revenue)"
                  fill="var(--color-revenue)"
                  fillOpacity={0.4}
                  name="Revenue"
                />
              </AreaChart>
            </ChartContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
