import { BadgeProps } from '@/components/ui/badge'

// Centralized status badge configuration for consistent styling across the application

export type StatusCategory = 'trip' | 'shipment' | 'vehicle' | 'driver' | 'vendor' | 'payment' | 'invoice'

export interface StatusConfig {
  label: string
  variant: BadgeProps['variant']
  className?: string
}

// Trip Status Configuration
export const TRIP_STATUS_CONFIG: Record<string, StatusConfig> = {
  PLANNED: { label: 'Planned', variant: 'secondary' },
  DISPATCHED: { label: 'Dispatched', variant: 'default' },
  EN_ROUTE_TO_PICKUP: { label: 'En Route', variant: 'outline' },
  AT_PICKUP: { label: 'At Pickup', variant: 'outline' },
  LOADING: { label: 'Loading', variant: 'outline' },
  IN_TRANSIT: { label: 'In Transit', variant: 'default' },
  AT_DELIVERY: { label: 'At Delivery', variant: 'outline' },
  UNLOADING: { label: 'Unloading', variant: 'outline' },
  COMPLETED: { label: 'Completed', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' },
  ON_HOLD: { label: 'On Hold', variant: 'outline' },
  EXCEPTION: { label: 'Exception', variant: 'destructive' },
}

// Shipment Status Configuration
export const SHIPMENT_STATUS_CONFIG: Record<string, StatusConfig> = {
  DRAFT: { label: 'Draft', variant: 'secondary' },
  PENDING: { label: 'Pending', variant: 'secondary' },
  QUOTED: { label: 'Quoted', variant: 'outline' },
  CONFIRMED: { label: 'Confirmed', variant: 'default' },
  DISPATCHED: { label: 'Dispatched', variant: 'default' },
  IN_TRANSIT: { label: 'In Transit', variant: 'default' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', variant: 'default' },
  DELIVERED: { label: 'Delivered', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' },
  ON_HOLD: { label: 'On Hold', variant: 'outline' },
  EXCEPTION: { label: 'Exception', variant: 'destructive' },
}

// Vehicle Status Configuration
export const VEHICLE_STATUS_CONFIG: Record<string, StatusConfig> = {
  ACTIVE: { label: 'Active', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  INACTIVE: { label: 'Inactive', variant: 'secondary' },
  MAINTENANCE: { label: 'Maintenance', variant: 'outline' },
  OUT_OF_SERVICE: { label: 'Out of Service', variant: 'destructive' },
  SOLD: { label: 'Sold', variant: 'secondary' },
}

// Driver Status Configuration
export const DRIVER_STATUS_CONFIG: Record<string, StatusConfig> = {
  PENDING: { label: 'Pending', variant: 'secondary' },
  ACTIVE: { label: 'Active', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  INACTIVE: { label: 'Inactive', variant: 'secondary' },
  SUSPENDED: { label: 'Suspended', variant: 'destructive' },
  BLACKLISTED: { label: 'Blacklisted', variant: 'destructive' },
}

// Vendor Status Configuration
export const VENDOR_STATUS_CONFIG: Record<string, StatusConfig> = {
  PENDING: { label: 'Pending', variant: 'secondary' },
  ACTIVE: { label: 'Active', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  SUSPENDED: { label: 'Suspended', variant: 'destructive' },
  BLACKLISTED: { label: 'Blacklisted', variant: 'destructive' },
}

// Payment Status Configuration
export const PAYMENT_STATUS_CONFIG: Record<string, StatusConfig> = {
  PENDING: { label: 'Pending', variant: 'secondary' },
  PROCESSING: { label: 'Processing', variant: 'outline' },
  COMPLETED: { label: 'Completed', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  FAILED: { label: 'Failed', variant: 'destructive' },
  REFUNDED: { label: 'Refunded', variant: 'outline' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' },
}

// Invoice Status Configuration
export const INVOICE_STATUS_CONFIG: Record<string, StatusConfig> = {
  DRAFT: { label: 'Draft', variant: 'secondary' },
  SENT: { label: 'Sent', variant: 'outline' },
  VIEWED: { label: 'Viewed', variant: 'outline' },
  PARTIALLY_PAID: { label: 'Partial', variant: 'outline' },
  PAID: { label: 'Paid', variant: 'default', className: 'bg-green-600 text-white hover:bg-green-700' },
  OVERDUE: { label: 'Overdue', variant: 'destructive' },
  CANCELLED: { label: 'Cancelled', variant: 'secondary' },
  REFUNDED: { label: 'Refunded', variant: 'outline' },
}

// Priority Configuration
export const PRIORITY_CONFIG: Record<string, StatusConfig> = {
  LOW: { label: 'Low', variant: 'secondary' },
  NORMAL: { label: 'Normal', variant: 'outline' },
  HIGH: { label: 'High', variant: 'default', className: 'bg-orange-500 text-white hover:bg-orange-600' },
  URGENT: { label: 'Urgent', variant: 'destructive' },
}

// Generic function to get status config
export function getStatusConfig(status: string, category: StatusCategory): StatusConfig {
  const configs: Record<StatusCategory, Record<string, StatusConfig>> = {
    trip: TRIP_STATUS_CONFIG,
    shipment: SHIPMENT_STATUS_CONFIG,
    vehicle: VEHICLE_STATUS_CONFIG,
    driver: DRIVER_STATUS_CONFIG,
    vendor: VENDOR_STATUS_CONFIG,
    payment: PAYMENT_STATUS_CONFIG,
    invoice: INVOICE_STATUS_CONFIG,
  }
  
  const config = configs[category]?.[status];
  return config || { label: status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), variant: 'secondary' };
}

// Badge configuration for Badge component
export interface BadgeConfig {
  label: string;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
  className?: string;
}

export function getBadgeConfig(status: string, category: StatusCategory): BadgeConfig {
  const config = getStatusConfig(status, category);
  return {
    label: config.label,
    variant: config.variant,
    className: config.className,
  };
}
