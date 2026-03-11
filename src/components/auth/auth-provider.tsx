'use client';

import { useEffect, useState, createContext, useContext, useCallback, useRef } from 'react';
import { useAppStore } from '@/lib/store';

interface User {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  roles?: { code: string; name: string }[];
}

interface Tenant {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone: string;
}

interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: string[];
  roles: string[];
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  login: (email: string, password: string, tenantSlug?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    return {
      user: null,
      tenant: null,
      isAuthenticated: false,
      isLoading: true,
      permissions: [],
      roles: [],
      hasPermission: () => true,
      hasAnyPermission: () => true,
      login: async () => ({ success: false }),
      logout: async () => {},
    };
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  
  // Prevent multiple initialization
  const initRan = useRef(false);
  
  const { 
    user, 
    tenant, 
    token, 
    _hasHydrated,
    setUser, 
    setTenant, 
    setToken, 
    logout: storeLogout,
  } = useAppStore();

  // Load permissions from localStorage on mount
  useEffect(() => {
    try {
      const storedPermissions = localStorage.getItem('tms-permissions');
      const storedRoles = localStorage.getItem('tms-roles');
      if (storedPermissions) setPermissions(JSON.parse(storedPermissions));
      if (storedRoles) setRoles(JSON.parse(storedRoles));
    } catch {
      // Ignore
    }
  }, []);

  const hasPermission = useCallback((permission: string): boolean => {
    if (roles.includes('SUPER_ADMIN') || roles.includes('ADMIN')) return true;
    return permissions.includes(permission);
  }, [roles, permissions]);

  const hasAnyPermission = useCallback((perms: string[]): boolean => {
    if (roles.includes('SUPER_ADMIN') || roles.includes('ADMIN')) return true;
    return perms.some((p) => permissions.includes(p));
  }, [roles, permissions]);

  const login = useCallback(async (email: string, password: string, _tenantSlug?: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Normalize inputs before sending
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password.trim();

      if (!normalizedEmail || !normalizedPassword) {
        return { success: false, error: 'Please enter both email and password' };
      }

      console.log('[Auth] Sending login request for:', normalizedEmail);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password: normalizedPassword }),
        credentials: 'include', // Important: Include cookies in the request
      });

      const data = await response.json();
      
      console.log('[Auth] Login response:', { 
        status: response.status, 
        success: data.success, 
        code: data.code 
      });

      if (!response.ok || !data.success) {
        return { success: false, error: data.error || 'Login failed' };
      }

      // Include roles in user object for useRoleAccess hook
      const userWithRoles = {
        ...data.data.user,
        roles: data.data.roles,
      };
      setUser(userWithRoles);
      setTenant(data.data.tenant);
      setToken(data.data.token);

      const perms = data.data.permissions?.map((p: { module: string; action: string; resource: string }) =>
        `${p.module}:${p.action}:${p.resource}`
      ) || [];
      const userRoles = data.data.roles?.map((r: { code: string }) => r.code) || [];

      try {
        localStorage.setItem('tms-permissions', JSON.stringify(perms));
        localStorage.setItem('tms-roles', JSON.stringify(userRoles));
      } catch {
        // Ignore
      }

      setPermissions(perms);
      setRoles(userRoles);

      return { success: true };
    } catch {
      return { success: false, error: 'An unexpected error occurred' };
    }
  }, [setUser, setTenant, setToken]);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { 
        method: 'POST',
        credentials: 'include', // Important: Include cookies in the request
      });
    } catch {
      // Ignore
    } finally {
      storeLogout();
      try {
        localStorage.removeItem('tms-permissions');
        localStorage.removeItem('tms-roles');
      } catch {
        // Ignore
      }
      setPermissions([]);
      setRoles([]);
    }
  }, [storeLogout]);

  // Single initialization effect
  useEffect(() => {
    if (initRan.current) return;
    initRan.current = true;
    
    const initAuth = async () => {
      // If user already exists from hydration, we're done
      if (user) {
        setIsLoading(false);
        return;
      }
      
      // Try to restore session from server using the cookie
      try {
        const meResponse = await fetch('/api/auth/me', {
          credentials: 'include', // Important: Include cookies in the request
        });
        if (meResponse.ok) {
          const meData = await meResponse.json();
          if (meData.success && meData.data?.user) {
            // User object from /api/auth/me already includes roles
            setUser(meData.data.user);
            setTenant(meData.data.tenant);
            if (meData.data.user.roles) {
              setRoles(meData.data.user.roles.map((r: { code: string }) => r.code));
            }
            setIsLoading(false);
            return;
          }
        }
      } catch {
        // Ignore - no valid session
      }
      
      // No session found - user needs to log in
      setIsLoading(false);
    };

    // Wait a tick for hydration
    const timer = setTimeout(initAuth, 50);
    return () => clearTimeout(timer);
  }, []); // Intentionally empty - only run once

  const value: AuthContextType = {
    user,
    tenant,
    isAuthenticated: !!user,
    isLoading,
    permissions,
    roles,
    hasPermission,
    hasAnyPermission,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
