'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppStore } from '@/lib/store';
import { getRedirectPath } from '@/config/roles';
import { 
  Truck,
  Shield,
  Users,
  Radio,
  Building2,
  Car,
  Package,
  DollarSign,
  Settings,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';

interface RoleOption {
  role: string;
  title: string;
  description: string;
  email: string;
  icon: React.ReactNode;
  color: string;
}

const roles: RoleOption[] = [
  {
    role: 'SUPER_ADMIN',
    title: 'Super Admin',
    description: 'Platform Administrator',
    email: 'superadmin@tms.com',
    icon: <Shield className="h-5 w-5" />,
    color: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100',
  },
  {
    role: 'ADMIN',
    title: 'Admin',
    description: 'Tenant Administrator',
    email: 'admin@demo.com',
    icon: <Users className="h-5 w-5" />,
    color: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
  },
  {
    role: 'FINANCE',
    title: 'Finance',
    description: 'Finance & Billing',
    email: 'finance@demo.com',
    icon: <DollarSign className="h-5 w-5" />,
    color: 'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100',
  },
  {
    role: 'OPERATIONS',
    title: 'Operations',
    description: 'Operations Management',
    email: 'operations@demo.com',
    icon: <Settings className="h-5 w-5" />,
    color: 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100',
  },
  {
    role: 'DISPATCHER',
    title: 'Dispatcher',
    description: 'Dispatch Operations',
    email: 'dispatcher@demo.com',
    icon: <Radio className="h-5 w-5" />,
    color: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100',
  },
  {
    role: 'VENDOR',
    title: 'Vendor',
    description: 'Vendor Portal',
    email: 'vendor@demo.com',
    icon: <Building2 className="h-5 w-5" />,
    color: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100',
  },
  {
    role: 'DRIVER',
    title: 'Driver',
    description: 'Driver App',
    email: 'driver@demo.com',
    icon: <Car className="h-5 w-5" />,
    color: 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100',
  },
  {
    role: 'SHIPPER',
    title: 'Shipper',
    description: 'Shipper Portal',
    email: 'shipper@demo.com',
    icon: <Package className="h-5 w-5" />,
    color: 'bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100',
  },
];

const DEFAULT_PASSWORD = 'Demo@123';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setTenant, setToken } = useAppStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('');

  // Clear any stale session on mount
  useEffect(() => {
    // Clear old sessions from localStorage
    try {
      localStorage.removeItem('tms-permissions');
      localStorage.removeItem('tms-roles');
    } catch {
      // Ignore
    }
  }, []);

  const handleRoleSelect = (role: RoleOption) => {
    setEmail(role.email);
    setPassword(DEFAULT_PASSWORD);
    setSelectedRole(role.role);
    setError('');
    setDebugInfo('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setDebugInfo('');

    try {
      // Normalize and validate inputs BEFORE any processing
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPassword = password.trim();

      // Client-side validation
      if (!trimmedEmail) {
        setError('Please enter your email address');
        setLoading(false);
        return;
      }

      if (!trimmedPassword) {
        setError('Please enter your password');
        setLoading(false);
        return;
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        setError('Please enter a valid email address');
        setLoading(false);
        return;
      }

      // Log what we're sending (for debugging)
      setDebugInfo(`Sending: email="${trimmedEmail}", password length=${trimmedPassword.length}`);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: trimmedEmail, 
          password: trimmedPassword 
        }),
        credentials: 'include', // Important: Include cookies in the request
      });

      const data = await response.json();

      // Log response for debugging
      setDebugInfo(`Response: status=${response.status}, success=${data.success}, code=${data.code || 'none'}`);
      console.log('[Login] Response:', { status: response.status, data });

      if (response.ok && data.success) {
        const userWithRoles = {
          ...data.data.user,
          roles: data.data.roles,
        };
        setUser(userWithRoles);
        setTenant(data.data.tenant);
        setToken(data.data.token);
        
        // Get role code and redirect
        const roleCode = data.data.roles?.[0]?.code || 'ADMIN';
        const redirectPath = getRedirectPath(roleCode);
        
        setDebugInfo(`Login successful! Redirecting to ${redirectPath}...`);
        
        // Small delay for state to settle
        setTimeout(() => {
          router.push(redirectPath);
          router.refresh();
        }, 100);
      } else {
        // Handle specific error codes
        const errorCode = data.code;
        let errorMessage = data.error || 'Login failed';
        
        if (errorCode === 'USER_NOT_FOUND' || errorCode === 'INVALID_PASSWORD') {
          errorMessage = 'Invalid email or password. Please check your credentials.';
        } else if (errorCode === 'ACCOUNT_INACTIVE') {
          errorMessage = 'Your account is not yet activated. Please contact support.';
        } else if (errorCode === 'ACCOUNT_SUSPENDED') {
          errorMessage = 'Your account has been suspended. Please contact support.';
        } else if (errorCode === 'TENANT_SUSPENDED') {
          errorMessage = 'Your organization account is suspended. Please contact support.';
        }
        
        setError(errorMessage);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Unable to connect to server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-5xl space-y-6">
        {/* Logo and Title */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary text-primary-foreground mb-4">
            <Truck className="h-10 w-10" />
          </div>
          <h1 className="text-4xl font-bold">TMS Platform</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Transport Management System
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Login Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Sign In
              </CardTitle>
              <CardDescription>
                Click a role card to auto-fill credentials, then sign in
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
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setSelectedRole(null);
                        setError('');
                        setDebugInfo('');
                      }}
                      className="pl-10"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                        setDebugInfo('');
                      }}
                      className="pl-10 pr-10"
                      required
                      autoComplete="current-password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
                
                {debugInfo && (
                  <p className="text-xs text-muted-foreground text-center mt-2 font-mono">
                    {debugInfo}
                  </p>
                )}
              </form>

              <div className="mt-4 p-3 bg-muted rounded-lg text-center">
                <p className="text-sm text-muted-foreground">
                  <strong>Demo Password:</strong>{' '}
                  <code className="px-2 py-1 bg-background rounded font-mono text-primary cursor-pointer hover:bg-primary/10" onClick={() => setPassword(DEFAULT_PASSWORD)}>Demo@123</code>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Role Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Quick Access
              </CardTitle>
              <CardDescription>
                Click a role to fill in demo credentials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {roles.map((role) => (
                  <Button
                    key={role.role}
                    type="button"
                    variant="outline"
                    className={`h-auto py-3 px-3 justify-start border-2 ${role.color} ${
                      selectedRole === role.role ? 'ring-2 ring-primary ring-offset-2' : ''
                    }`}
                    onClick={() => handleRoleSelect(role)}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <div className="flex-shrink-0">{role.icon}</div>
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-sm">{role.title}</span>
                          {selectedRole === role.role && (
                            <CheckCircle2 className="h-3 w-3 flex-shrink-0" />
                          )}
                        </div>
                        <span className="text-xs opacity-70 font-mono truncate block">
                          {role.email}
                        </span>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
              
              <div className="mt-4 p-3 border rounded-lg bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  <strong>Instructions:</strong> Click a role above to auto-fill the login form, 
                  then click "Sign In" to access the demo.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
