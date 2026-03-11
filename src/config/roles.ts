// Role configuration for TMS Platform
// Provides role-based navigation, permissions, and dashboard routing

export type RoleCode = 
  | 'SUPER_ADMIN' 
  | 'ADMIN' 
  | 'DISPATCHER' 
  | 'VENDOR' 
  | 'DRIVER' 
  | 'SHIPPER' 
  | 'FINANCE' 
  | 'OPERATIONS';

// Module and Action types for permission checking
export type Module = 
  | 'dashboard'
  | 'shipments'
  | 'trips'
  | 'marketplace'
  | 'vendors'
  | 'fleet'
  | 'drivers'
  | 'customers'
  | 'shippers'
  | 'billing'
  | 'analytics'
  | 'settings'
  | 'users'
  | 'roles'
  | 'audit'
  | 'integrations';

export type Action = 
  | 'view' 
  | 'create' 
  | 'edit' 
  | 'delete' 
  | 'dispatch' 
  | 'complete' 
  | 'bid' 
  | 'award' 
  | 'verify' 
  | 'blacklist' 
  | 'maintain' 
  | 'approve' 
  | 'export' 
  | 'manage';

export interface NavigationItem {
  title: string;
  href: string;
  icon: string;
  badge?: string;
}

export interface RoleConfig {
  name: string;
  code: RoleCode;
  description: string;
  redirectPath: string;
  navigation: NavigationItem[];
  permissions: string[];
}

// Navigation items by role
const ADMIN_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' },
  { title: 'Shipments', href: '/shipments', icon: 'Package' },
  { title: 'Trips', href: '/trips', icon: 'Truck' },
  { title: 'Marketplace', href: '/marketplace', icon: 'Store' },
  { title: 'Vendors', href: '/vendors', icon: 'Building2' },
  { title: 'Fleet', href: '/fleet', icon: 'Car' },
  { title: 'Customers', href: '/customers', icon: 'Users' },
  { title: 'Billing', href: '/billing', icon: 'Receipt' },
  { title: 'Analytics', href: '/analytics', icon: 'BarChart3' },
  { title: 'Settings', href: '/settings', icon: 'Settings' },
];

const SUPER_ADMIN_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' },
  { title: 'Tenants', href: '/tenants', icon: 'Building' },
  { title: 'Users', href: '/users', icon: 'Users' },
  { title: 'Shipments', href: '/shipments', icon: 'Package' },
  { title: 'Trips', href: '/trips', icon: 'Truck' },
  { title: 'Vendors', href: '/vendors', icon: 'Building2' },
  { title: 'Analytics', href: '/analytics', icon: 'BarChart3' },
  { title: 'Settings', href: '/settings', icon: 'Settings' },
];

const DISPATCHER_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/dispatcher', icon: 'LayoutDashboard' },
  { title: 'Dispatch Board', href: '/dispatch', icon: 'Radio' },
  { title: 'Shipments', href: '/shipments', icon: 'Package' },
  { title: 'Trips', href: '/trips', icon: 'Truck' },
  { title: 'Marketplace', href: '/marketplace', icon: 'Store' },
  { title: 'Fleet', href: '/fleet', icon: 'Car' },
  { title: 'Drivers', href: '/drivers', icon: 'User' },
];

const VENDOR_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/vendor', icon: 'LayoutDashboard' },
  { title: 'Load Board', href: '/load-board', icon: 'ClipboardList' },
  { title: 'My Trips', href: '/trips', icon: 'Truck' },
  { title: 'My Fleet', href: '/fleet', icon: 'Car' },
  { title: 'My Drivers', href: '/drivers', icon: 'Users' },
  { title: 'Settlements', href: '/settlements', icon: 'DollarSign' },
  { title: 'Profile', href: '/profile', icon: 'User' },
];

const DRIVER_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/driver', icon: 'LayoutDashboard' },
  { title: 'My Trips', href: '/driver/trips', icon: 'Truck' },
  { title: 'Documents', href: '/driver/documents', icon: 'FileText' },
  { title: 'Profile', href: '/driver/profile', icon: 'User' },
];

const SHIPPER_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/shipper', icon: 'LayoutDashboard' },
  { title: 'My Shipments', href: '/shipments', icon: 'Package' },
  { title: 'Book Shipment', href: '/shipments/new', icon: 'Plus' },
  { title: 'Track', href: '/track', icon: 'MapPin' },
  { title: 'Invoices', href: '/billing', icon: 'Receipt' },
  { title: 'Documents', href: '/documents', icon: 'FileText' },
  { title: 'Profile', href: '/profile', icon: 'User' },
];

const FINANCE_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/finance', icon: 'LayoutDashboard' },
  { title: 'Invoices', href: '/billing', icon: 'Receipt' },
  { title: 'Payments', href: '/payments', icon: 'CreditCard' },
  { title: 'Payouts', href: '/payouts', icon: 'DollarSign' },
  { title: 'Settlements', href: '/settlements', icon: 'FileCheck' },
  { title: 'Reports', href: '/analytics', icon: 'BarChart3' },
];

const OPERATIONS_NAVIGATION: NavigationItem[] = [
  { title: 'Dashboard', href: '/operations', icon: 'LayoutDashboard' },
  { title: 'Shipments', href: '/shipments', icon: 'Package' },
  { title: 'Trips', href: '/trips', icon: 'Truck' },
  { title: 'Vendors', href: '/vendors', icon: 'Building2' },
  { title: 'Analytics', href: '/analytics', icon: 'BarChart3' },
];

// Permission sets by role
const ADMIN_PERMISSIONS = [
  'dashboard:view:all',
  'shipments:view:all', 'shipments:create:all', 'shipments:edit:all', 'shipments:delete:all', 'shipments:dispatch:all',
  'trips:view:all', 'trips:create:all', 'trips:edit:all', 'trips:dispatch:all',
  'marketplace:view:all', 'marketplace:create:all', 'marketplace:bid:all', 'marketplace:award:all',
  'vendors:view:all', 'vendors:create:all', 'vendors:edit:all', 'vendors:verify:all',
  'fleet:view:all', 'fleet:create:all', 'fleet:edit:all',
  'drivers:view:all', 'drivers:create:all', 'drivers:edit:all', 'drivers:verify:all',
  'customers:view:all', 'customers:create:all', 'customers:edit:all',
  'shippers:view:all', 'shippers:create:all', 'shippers:edit:all',
  'billing:view:all', 'billing:create:all', 'billing:edit:all', 'billing:approve:all',
  'analytics:view:all', 'analytics:export:all',
  'settings:view:all', 'settings:edit:all',
  'users:view:all', 'users:create:all', 'users:edit:all',
  'audit:view:all',
];

const SUPER_ADMIN_PERMISSIONS = [
  ...ADMIN_PERMISSIONS,
  'roles:view:all', 'roles:manage:all',
  'integrations:view:all', 'integrations:manage:all',
];

const DISPATCHER_PERMISSIONS = [
  'dashboard:view:all',
  'shipments:view:all', 'shipments:create:all', 'shipments:edit:all', 'shipments:dispatch:all',
  'trips:view:all', 'trips:create:all', 'trips:edit:all', 'trips:dispatch:all',
  'marketplace:view:all', 'marketplace:create:all', 'marketplace:award:all',
  'fleet:view:all',
  'drivers:view:all',
  'analytics:view:all',
];

const VENDOR_PERMISSIONS = [
  'dashboard:view:all',
  'trips:view:own', 'trips:edit:own',
  'marketplace:view:all', 'marketplace:bid:own',
  'fleet:view:own', 'fleet:create:own', 'fleet:edit:own',
  'drivers:view:own', 'drivers:create:own', 'drivers:edit:own',
  'billing:view:own',
];

const DRIVER_PERMISSIONS = [
  'dashboard:view:all',
  'trips:view:own', 'trips:edit:own', 'trips:complete:own',
  'fleet:view:assigned',
];

const SHIPPER_PERMISSIONS = [
  'dashboard:view:all',
  'shipments:view:own', 'shipments:create:own', 'shipments:edit:own',
  'marketplace:view:all', 'marketplace:create:own',
  'billing:view:own',
];

const FINANCE_PERMISSIONS = [
  'dashboard:view:all',
  'billing:view:all', 'billing:create:all', 'billing:edit:all', 'billing:approve:all',
  'analytics:view:all', 'analytics:export:all',
  'audit:view:all',
];

const OPERATIONS_PERMISSIONS = [
  'dashboard:view:all',
  'shipments:view:all', 'shipments:edit:all',
  'trips:view:all', 'trips:edit:all',
  'vendors:view:all',
  'analytics:view:all',
];

// Role configurations map
export const ROLE_CONFIGS: Record<RoleCode, RoleConfig> = {
  SUPER_ADMIN: {
    name: 'Super Administrator',
    code: 'SUPER_ADMIN',
    description: 'Platform administrator with full system access',
    redirectPath: '/admin',
    navigation: SUPER_ADMIN_NAVIGATION,
    permissions: SUPER_ADMIN_PERMISSIONS,
  },
  ADMIN: {
    name: 'Administrator',
    code: 'ADMIN',
    description: 'Tenant administrator with full access',
    redirectPath: '/admin',
    navigation: ADMIN_NAVIGATION,
    permissions: ADMIN_PERMISSIONS,
  },
  DISPATCHER: {
    name: 'Dispatcher',
    code: 'DISPATCHER',
    description: 'Dispatch operations access',
    redirectPath: '/dispatcher',
    navigation: DISPATCHER_NAVIGATION,
    permissions: DISPATCHER_PERMISSIONS,
  },
  VENDOR: {
    name: 'Vendor',
    code: 'VENDOR',
    description: 'Vendor portal access',
    redirectPath: '/vendor',
    navigation: VENDOR_NAVIGATION,
    permissions: VENDOR_PERMISSIONS,
  },
  DRIVER: {
    name: 'Driver',
    code: 'DRIVER',
    description: 'Driver app access',
    redirectPath: '/driver',
    navigation: DRIVER_NAVIGATION,
    permissions: DRIVER_PERMISSIONS,
  },
  SHIPPER: {
    name: 'Shipper',
    code: 'SHIPPER',
    description: 'Shipper portal access',
    redirectPath: '/shipper',
    navigation: SHIPPER_NAVIGATION,
    permissions: SHIPPER_PERMISSIONS,
  },
  FINANCE: {
    name: 'Finance Manager',
    code: 'FINANCE',
    description: 'Finance and billing access',
    redirectPath: '/finance',
    navigation: FINANCE_NAVIGATION,
    permissions: FINANCE_PERMISSIONS,
  },
  OPERATIONS: {
    name: 'Operations Manager',
    code: 'OPERATIONS',
    description: 'Operations management access',
    redirectPath: '/operations',
    navigation: OPERATIONS_NAVIGATION,
    permissions: OPERATIONS_PERMISSIONS,
  },
};

// Helper functions
export function getRoleConfig(roleCode: string): RoleConfig | null {
  const code = roleCode.toUpperCase() as RoleCode;
  return ROLE_CONFIGS[code] || null;
}

export function isValidRole(roleCode: string): boolean {
  const code = roleCode.toUpperCase() as RoleCode;
  return code in ROLE_CONFIGS;
}

export function getRedirectPath(roleCode: string): string {
  const config = getRoleConfig(roleCode);
  return config?.redirectPath || '/login';
}

export function getRoleNavigation(roleCode: string): NavigationItem[] {
  const config = getRoleConfig(roleCode);
  return config?.navigation || [];
}

export function getRolePermissions(roleCode: string): string[] {
  const config = getRoleConfig(roleCode);
  return config?.permissions || [];
}

export function hasPermission(roleCode: string, module: string, action: string): boolean {
  const permissions = getRolePermissions(roleCode);
  const permission = `${module}:${action}:all`;
  const ownPermission = `${module}:${action}:own`;
  
  return permissions.includes(permission) || permissions.includes(ownPermission);
}

export function hasAnyPermission(roleCode: string, requiredPermissions: string[]): boolean {
  const rolePermissions = getRolePermissions(roleCode);
  return requiredPermissions.some(p => rolePermissions.includes(p));
}

export function hasAllPermissions(roleCode: string, requiredPermissions: string[]): boolean {
  const rolePermissions = getRolePermissions(roleCode);
  return requiredPermissions.every(p => rolePermissions.includes(p));
}

// Get all available roles
export function getAllRoles(): RoleConfig[] {
  return Object.values(ROLE_CONFIGS);
}

// Check if user can access a specific route
export function canAccessRoute(roleCode: string, route: string): boolean {
  const navigation = getRoleNavigation(roleCode);
  
  // Super admin and admin can access all routes
  if (roleCode === 'SUPER_ADMIN' || roleCode === 'ADMIN') {
    return true;
  }
  
  // Check if route is in navigation
  return navigation.some(nav => {
    // Exact match
    if (route === nav.href) return true;
    // Route starts with nav href (sub-routes)
    if (route.startsWith(nav.href + '/')) return true;
    return false;
  });
}

// Export types
export type { NavigationItem as NavigationItemType, RoleConfig as RoleConfigType };
