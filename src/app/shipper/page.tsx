'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { ShipperDashboard } from '@/components/dashboard/shipper-dashboard';

export default function ShipperDashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login/shipper');
      return;
    }
    if (userRole && userRole !== 'SHIPPER') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  if (!isAuthenticated || (userRole && userRole !== 'SHIPPER')) {
    return null;
  }

  return (
    <MainLayout>
      <ShipperDashboard />
    </MainLayout>
  );
}
