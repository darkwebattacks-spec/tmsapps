'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { DollarSign, FileCheck, Clock, CheckCircle, Eye } from 'lucide-react';

const mockSettlements = [
  { id: '1', tripNumber: 'TRP-001', amount: 3200, status: 'COMPLETED', date: '2024-01-15', vendor: 'Swift Logistics Inc' },
  { id: '2', tripNumber: 'TRP-002', amount: 2800, status: 'PROCESSING', date: '2024-01-14', vendor: 'Swift Logistics Inc' },
  { id: '3', tripNumber: 'TRP-003', amount: 1500, status: 'PENDING', date: '2024-01-13', vendor: 'Swift Logistics Inc' },
];

export default function SettlementsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && !['SUPER_ADMIN', 'ADMIN', 'VENDOR', 'FINANCE'].includes(userRole)) {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || (userRole && !['SUPER_ADMIN', 'ADMIN', 'VENDOR', 'FINANCE'].includes(userRole))) {
    return null;
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'COMPLETED': 'bg-green-500',
      'PROCESSING': 'bg-yellow-500',
      'PENDING': 'bg-orange-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const totalPending = mockSettlements.filter(s => s.status !== 'COMPLETED').reduce((sum, s) => sum + s.amount, 0);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settlements</h1>
            <p className="text-muted-foreground">View and manage your payment settlements</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Payouts</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalPending.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Processing</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$3,200</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Settled</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$75,000</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Settlements</CardTitle>
              <FileCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockSettlements.length}</div>
              <p className="text-xs text-muted-foreground">Recent</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Settlements</CardTitle>
            <CardDescription>Your trip settlement history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSettlements.map((settlement) => (
                <div key={settlement.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${getStatusColor(settlement.status)}`} />
                    <div>
                      <p className="font-medium">{settlement.tripNumber}</p>
                      <p className="text-sm text-muted-foreground">{settlement.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">${settlement.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={settlement.status === 'COMPLETED' ? 'default' : 'secondary'}>
                      {settlement.status}
                    </Badge>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
