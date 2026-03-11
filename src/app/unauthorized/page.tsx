'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/lib/store';
import { getRedirectPath } from '@/config/roles';
import { ShieldX, ArrowLeft, LogOut } from 'lucide-react';

export default function UnauthorizedPage() {
  const router = useRouter();
  const { user, logout } = useAppStore();

  // Get user's role
  const userRole = user && (user as { roles?: { code: string }[] }).roles?.[0]?.code || null;
  const dashboardPath = userRole ? getRedirectPath(userRole) : '/login';

  const handleGoToDashboard = () => {
    if (userRole) {
      router.push(dashboardPath);
    } else {
      router.push('/login');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  useEffect(() => {
    // If not authenticated, redirect to login
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <ShieldX className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl">Access Denied</CardTitle>
          <CardDescription>
            You don't have permission to access this page
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 text-sm">
            <p className="font-medium">Your role: <span className="text-primary">{userRole?.replace(/_/g, ' ') || 'Unknown'}</span></p>
            <p className="text-muted-foreground mt-1">
              This page requires a different role to access. Please contact your administrator if you believe this is an error.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button onClick={handleGoToDashboard} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go to Your Dashboard
            </Button>
            <Button variant="outline" onClick={handleLogout} className="w-full">
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
