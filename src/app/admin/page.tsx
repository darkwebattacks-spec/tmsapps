'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { AdminDashboard } from '@/components/dashboard/admin-dashboard';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    // Wait for hydration to complete before checking auth
    if (!isHydrated || isLoading) return;

    if (!isAuthenticated) {
      router.push('/login/admin');
      return;
    }

    // Check role after hydration - Admin or Super Admin
    if (userRole && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  // Show loading while hydrating
  if (!isHydrated || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not admin
  if (!isAuthenticated || (userRole && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN')) {
    return null;
  }

  return (
    <MainLayout>
      <AdminDashboard />
    </MainLayout>
  );
}
