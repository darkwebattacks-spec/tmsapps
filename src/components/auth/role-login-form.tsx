'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppStore } from '@/lib/store';
import { 
  Mail, 
  Lock, 
  Loader2,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';

// Map role codes to dashboard paths
const ROLE_DASHBOARD_PATHS: Record<string, string> = {
  'SUPER_ADMIN': '/admin',
  'ADMIN': '/admin',
  'DISPATCHER': '/dispatcher',
  'VENDOR': '/vendor',
  'DRIVER': '/driver',
  'SHIPPER': '/shipper',
  'FINANCE': '/finance',
  'OPERATIONS': '/operations',
};

function getDashboardPath(role: string): string {
  return ROLE_DASHBOARD_PATHS[role] || '/login';
}

interface RoleLoginProps {
  role: string;
  roleTitle: string;
  roleDescription: string;
  icon: React.ReactNode;
  accentColor: string;
  demoEmail?: string;
  demoPassword?: string;
}

export function RoleLoginForm({ role, roleTitle, roleDescription, icon, accentColor, demoEmail, demoPassword }: RoleLoginProps) {
  const defaultPassword = 'Demo@123';
  const [email, setEmail] = useState(demoEmail || '');
  const [password, setPassword] = useState(demoPassword || defaultPassword);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUser, setTenant, setToken } = useAppStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Normalize and validate inputs
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPassword = password.trim();

      if (!trimmedEmail || !trimmedPassword) {
        setError('Please enter both email and password');
        setLoading(false);
        return;
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password: trimmedPassword }),
        credentials: 'include', // Important: Include cookies in the request
      });

      const data = await response.json();
      console.log('[RoleLogin] Response:', { status: response.status, success: data.success, code: data.code });

      if (response.ok && data.success) {
        // Verify the user has the correct role
        const userRoles = data.data.roles?.map((r: { code: string }) => r.code) || [];
        const primaryRole = userRoles[0] || role;
        
        // For non-SUPER_ADMIN logins, verify role matches
        if (role !== 'SUPER_ADMIN' && !userRoles.includes(role)) {
          setError(`This account does not have ${roleTitle} privileges. Your role is: ${userRoles.join(', ')}`);
          setLoading(false);
          return;
        }
        
        // Store user with roles included
        const userWithRoles = {
          ...data.data.user,
          roles: data.data.roles,
        };
        setUser(userWithRoles);
        setTenant(data.data.tenant);
        setToken(data.data.token);
        
        // Redirect to role-specific dashboard
        const dashboardPath = getDashboardPath(primaryRole);
        router.push(dashboardPath);
        router.refresh();
      } else {
        setError(data.error || 'Login failed');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          className="mb-4"
          onClick={() => router.push('/login')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Role Selection
        </Button>

        {/* Logo and Title */}
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${accentColor} mb-4`}>
            {icon}
          </div>
          <h1 className="text-3xl font-bold">{roleTitle} Login</h1>
          <p className="text-muted-foreground mt-2">
            {roleDescription}
          </p>
        </div>

        {/* Login Form */}
        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Sign in to your {roleTitle} account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-muted-foreground text-center w-full">
              Don&apos;t have an account?{' '}
              <Link href={`/signup/${role.toLowerCase().replace('_', '-')}`} className="text-primary hover:underline">
                Sign up
              </Link>
            </div>
          </CardFooter>
        </Card>

        {/* Demo Credentials */}
        {demoEmail && (
          <Card className="bg-muted/50">
            <CardContent className="pt-4">
              <p className="text-sm text-center text-muted-foreground">
                Demo: <span className="font-mono font-medium">{demoEmail}</span> / <span className="font-mono font-medium">Demo@123</span>
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
