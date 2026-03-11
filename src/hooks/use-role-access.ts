'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { 
  getRoleConfig, 
  hasPermission, 
  getRedirectPath, 
  type Module, 
  type Action 
} from '@/config/roles';

export function useRoleAccess() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, _hasHydrated, refreshUser, logout } = useAppStore();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const hasAttemptedRefresh = useRef(false);

  // Get user's primary role - only after hydration
  const userRole = _hasHydrated && user 
    ? (user as { roles?: { code: string }[] })?.roles?.[0]?.code || null 
    : null;
  const roleConfig = userRole ? getRoleConfig(userRole) : null;

  // Wait for hydration to complete - derive loading state from hydration state
  const isLoading = !_hasHydrated || isRefreshing;

  // Refresh user data if roles are missing but user is authenticated
  useEffect(() => {
    // Mark that we've attempted refresh once hydration is complete
    if (!_hasHydrated) return;
    
    // If user is authenticated but has no roles, try to refresh
    const needsRefresh = isAuthenticated && user && !(user as { roles?: { code: string }[] })?.roles?.length;
    
    if (needsRefresh && !hasAttemptedRefresh.current && !isRefreshing) {
      hasAttemptedRefresh.current = true;
      
      // Use async IIFE to handle the async refresh
      (async () => {
        setIsRefreshing(true);
        const success = await refreshUser();
        setIsRefreshing(false);
        
        if (!success) {
          // If refresh failed, redirect to login
          console.log('Session refresh failed, redirecting to login');
          logout();
          router.push('/login');
        }
      })();
    } else if (!needsRefresh && !hasAttemptedRefresh.current) {
      hasAttemptedRefresh.current = true;
    }
  }, [_hasHydrated, isAuthenticated, user, isRefreshing, refreshUser, logout, router]);

  // Check if user has specific permission
  const checkPermission = useCallback((module: Module, action: Action): boolean => {
    if (!userRole) return false;
    return hasPermission(userRole, module, action);
  }, [userRole]);

  // Check if user can access a specific route
  const canAccessRoute = useCallback((route: string): boolean => {
    if (!userRole || !roleConfig) return false;

    // Super admin and admin can access all routes
    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
      return true;
    }

    // Check if route starts with any of the navigation hrefs for this role
    const navigation = roleConfig.navigation;
    return navigation.some(nav => {
      // Exact match
      if (route === nav.href) return true;
      // Route starts with nav href (sub-routes)
      if (route.startsWith(nav.href + '/')) return true;
      // Nav href is the redirect path
      if (nav.href === roleConfig.redirectPath && route === nav.href) return true;
      return false;
    });
  }, [userRole, roleConfig]);

  // Get redirect path for current user
  const getUserRedirectPath = useCallback((): string => {
    if (!userRole) return '/login';
    return getRedirectPath(userRole);
  }, [userRole]);

  // Protect a route - redirect if not authorized
  const protectRoute = useCallback((requiredRole?: string, requiredPermission?: { module: Module; action: Action }) => {
    // Still loading - don't redirect yet
    if (isLoading) {
      return false;
    }

    // Not authenticated
    if (!isAuthenticated || !user) {
      router.push('/login');
      return false;
    }

    // No role available after refresh attempt
    if (!userRole && hasAttemptedRefresh.current) {
      router.push('/login');
      return false;
    }

    // Check required role
    if (requiredRole && userRole !== requiredRole) {
      router.push(getUserRedirectPath());
      return false;
    }

    // Check required permission
    if (requiredPermission) {
      const hasAccess = checkPermission(requiredPermission.module, requiredPermission.action);
      if (!hasAccess) {
        router.push(getUserRedirectPath());
        return false;
      }
    }

    // Check if route is accessible for this role
    if (userRole && !canAccessRoute(pathname)) {
      router.push(getUserRedirectPath());
      return false;
    }

    return true;
  }, [isLoading, isAuthenticated, user, userRole, router, checkPermission, canAccessRoute, pathname, getUserRedirectPath]);

  // Check if current user is of a specific role
  const isRole = useCallback((role: string): boolean => {
    return userRole === role;
  }, [userRole]);

  // Check if current user is one of several roles
  const isAnyRole = useCallback((roles: string[]): boolean => {
    return userRole ? roles.includes(userRole) : false;
  }, [userRole]);

  return {
    userRole,
    roleConfig,
    isAuthenticated,
    isLoading,
    isHydrated: _hasHydrated,
    checkPermission,
    canAccessRoute,
    getUserRedirectPath,
    protectRoute,
    isRole,
    isAnyRole,
  };
}

// Hook for protecting pages with role-based access
export function useRequireRole(requiredRole?: string) {
  const { protectRoute, isAuthenticated } = useRoleAccess();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (requiredRole) {
      protectRoute(requiredRole);
    }
  }, [isAuthenticated, requiredRole, protectRoute, router]);
}

// Hook for protecting pages with permission-based access
export function useRequirePermission(module: Module, action: Action) {
  const { checkPermission, isAuthenticated, getUserRedirectPath } = useRoleAccess();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (!checkPermission(module, action)) {
      router.push(getUserRedirectPath());
    }
  }, [isAuthenticated, module, action, checkPermission, getUserRedirectPath, router]);
}

export default useRoleAccess;
