'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { DollarSign, ArrowDownLeft, Clock, CheckCircle, Eye, Building2 } from 'lucide-react';

const mockPayouts = [
  { id: '1', vendor: 'Swift Logistics Inc', amount: 8500, status: 'COMPLETED', date: '2024-01-15', reference: 'PO-2024-001' },
  { id: '2', vendor: 'FastTrack Transport', amount: 6200, status: 'PROCESSING', date: '2024-01-14', reference: 'PO-2024-002' },
  { id: '3', vendor: 'Swift Logistics Inc', amount: 4800, status: 'PENDING', date: '2024-01-13', reference: 'PO-2024-003' },
];

export default function PayoutsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && !['SUPER_ADMIN', 'ADMIN', 'FINANCE'].includes(userRole)) {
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

  if (!isAuthenticated || (userRole && !['SUPER_ADMIN', 'ADMIN', 'FINANCE'].includes(userRole))) {
    return null;
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Payouts</h1>
            <p className="text-muted-foreground">Manage vendor payouts</p>
          </div>
          <Button>
            <ArrowDownLeft className="mr-2 h-4 w-4" />
            Create Payout
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$89,500</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Processing</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$11,000</div>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">28</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Vendors</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-xs text-muted-foreground">Active</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Payouts</CardTitle>
            <CardDescription>Vendor payment history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockPayouts.map((payout) => (
                <div key={payout.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <Building2 className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="font-medium">{payout.vendor}</p>
                      <p className="text-sm text-muted-foreground">{payout.date} • Ref: {payout.reference}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">${payout.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={payout.status === 'COMPLETED' ? 'default' : 'secondary'}>
                      {payout.status}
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
