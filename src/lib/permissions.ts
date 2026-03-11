// Permission definitions for TMS Platform
// Format: MODULE:ACTION:RESOURCE

export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'dashboard:view:all',

  // Shipments
  SHIPMENTS_VIEW: 'shipments:view:all',
  SHIPMENTS_CREATE: 'shipments:create:all',
  SHIPMENTS_EDIT: 'shipments:edit:all',
  SHIPMENTS_DELETE: 'shipments:delete:all',
  SHIPMENTS_DISPATCH: 'shipments:dispatch:all',
  SHIPMENTS_CANCEL: 'shipments:cancel:all',

  // Trips
  TRIPS_VIEW: 'trips:view:all',
  TRIPS_CREATE: 'trips:create:all',
  TRIPS_EDIT: 'trips:edit:all',
  TRIPS_DELETE: 'trips:delete:all',
  TRIPS_DISPATCH: 'trips:dispatch:all',
  TRIPS_COMPLETE: 'trips:complete:all',

  // Marketplace / Load Offers
  MARKETPLACE_VIEW: 'marketplace:view:all',
  MARKETPLACE_CREATE: 'marketplace:create:all',
  MARKETPLACE_EDIT: 'marketplace:edit:all',
  MARKETPLACE_DELETE: 'marketplace:delete:all',
  MARKETPLACE_BID: 'marketplace:bid:all',
  MARKETPLACE_AWARD: 'marketplace:award:all',

  // Vendors
  VENDORS_VIEW: 'vendors:view:all',
  VENDORS_CREATE: 'vendors:create:all',
  VENDORS_EDIT: 'vendors:edit:all',
  VENDORS_DELETE: 'vendors:delete:all',
  VENDORS_VERIFY: 'vendors:verify:all',
  VENDORS_BLACKLIST: 'vendors:blacklist:all',

  // Fleet / Vehicles
  FLEET_VIEW: 'fleet:view:all',
  FLEET_CREATE: 'fleet:create:all',
  FLEET_EDIT: 'fleet:edit:all',
  FLEET_DELETE: 'fleet:delete:all',
  FLEET_MAINTAIN: 'fleet:maintain:all',

  // Drivers
  DRIVERS_VIEW: 'drivers:view:all',
  DRIVERS_CREATE: 'drivers:create:all',
  DRIVERS_EDIT: 'drivers:edit:all',
  DRIVERS_DELETE: 'drivers:delete:all',
  DRIVERS_VERIFY: 'drivers:verify:all',

  // Customers
  CUSTOMERS_VIEW: 'customers:view:all',
  CUSTOMERS_CREATE: 'customers:create:all',
  CUSTOMERS_EDIT: 'customers:edit:all',
  CUSTOMERS_DELETE: 'customers:delete:all',

  // Shippers
  SHIPPERS_VIEW: 'shippers:view:all',
  SHIPPERS_CREATE: 'shippers:create:all',
  SHIPPERS_EDIT: 'shippers:edit:all',
  SHIPPERS_DELETE: 'shippers:delete:all',

  // Billing
  BILLING_VIEW: 'billing:view:all',
  BILLING_CREATE: 'billing:create:all',
  BILLING_EDIT: 'billing:edit:all',
  BILLING_DELETE: 'billing:delete:all',
  BILLING_APPROVE: 'billing:approve:all',

  // Analytics
  ANALYTICS_VIEW: 'analytics:view:all',
  ANALYTICS_EXPORT: 'analytics:export:all',

  // Settings
  SETTINGS_VIEW: 'settings:view:all',
  SETTINGS_EDIT: 'settings:edit:all',

  // User Management
  USERS_VIEW: 'users:view:all',
  USERS_CREATE: 'users:create:all',
  USERS_EDIT: 'users:edit:all',
  USERS_DELETE: 'users:delete:all',

  // Roles & Permissions
  ROLES_VIEW: 'roles:view:all',
  ROLES_MANAGE: 'roles:manage:all',

  // Audit Logs
  AUDIT_VIEW: 'audit:view:all',

  // Integrations
  INTEGRATIONS_VIEW: 'integrations:view:all',
  INTEGRATIONS_MANAGE: 'integrations:manage:all',
} as const;

export type PermissionCode = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Route permission mapping
export const ROUTE_PERMISSIONS: Record<string, string[]> = {
  '/': [PERMISSIONS.DASHBOARD_VIEW],
  '/shipments': [PERMISSIONS.SHIPMENTS_VIEW],
  '/trips': [PERMISSIONS.TRIPS_VIEW],
  '/marketplace': [PERMISSIONS.MARKETPLACE_VIEW],
  '/vendors': [PERMISSIONS.VENDORS_VIEW],
  '/fleet': [PERMISSIONS.FLEET_VIEW],
  '/customers': [PERMISSIONS.CUSTOMERS_VIEW],
  '/billing': [PERMISSIONS.BILLING_VIEW],
  '/analytics': [PERMISSIONS.ANALYTICS_VIEW],
  '/settings': [PERMISSIONS.SETTINGS_VIEW],
  '/users': [PERMISSIONS.USERS_VIEW],
  '/roles': [PERMISSIONS.ROLES_VIEW],
  '/audit': [PERMISSIONS.AUDIT_VIEW],
};
