'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Users, Plus, Shield, Mail } from 'lucide-react';

const mockUsers = [
  { id: '1', name: 'Super Admin', email: 'superadmin@tms.com', role: 'SUPER_ADMIN', status: 'ACTIVE' },
  { id: '2', name: 'Admin User', email: 'admin@demo.com', role: 'ADMIN', status: 'ACTIVE' },
  { id: '3', name: 'Sarah Dispatcher', email: 'dispatcher@demo.com', role: 'DISPATCHER', status: 'ACTIVE' },
  { id: '4', name: 'Victor Vendor', email: 'vendor@demo.com', role: 'VENDOR', status: 'ACTIVE' },
  { id: '5', name: 'David Driver', email: 'driver@demo.com', role: 'DRIVER', status: 'ACTIVE' },
  { id: '6', name: 'Steven Shipper', email: 'shipper@demo.com', role: 'SHIPPER', status: 'ACTIVE' },
  { id: '7', name: 'Fiona Finance', email: 'finance@demo.com', role: 'FINANCE', status: 'ACTIVE' },
  { id: '8', name: 'Oliver Operations', email: 'operations@demo.com', role: 'OPERATIONS', status: 'ACTIVE' },
];

export default function UsersPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (userRole && !['SUPER_ADMIN', 'ADMIN'].includes(userRole)) {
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

  if (!isAuthenticated || (userRole && !['SUPER_ADMIN', 'ADMIN'].includes(userRole))) {
    return null;
  }

  const getRoleBadgeVariant = (role: string) => {
    if (role === 'SUPER_ADMIN') return 'destructive';
    if (role === 'ADMIN') return 'default';
    return 'secondary';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground">Manage users and their roles</p>
          </div>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockUsers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <Shield className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockUsers.filter(u => u.status === 'ACTIVE').length}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>Users with access to the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-full bg-primary/10">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                    <Button variant="outline" size="sm">Edit</Button>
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
