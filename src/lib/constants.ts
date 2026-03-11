// TMS Platform Constants

export const SHIPMENT_STATUS_CONFIG: Record<string, { label: string; color: string; description: string }> = {
  DRAFT: { label: 'Draft', color: 'secondary', description: 'Shipment is being prepared' },
  PENDING: { label: 'Pending', color: 'warning', description: 'Awaiting confirmation' },
  QUOTED: { label: 'Quoted', color: 'info', description: 'Quote provided to customer' },
  CONFIRMED: { label: 'Confirmed', color: 'default', description: 'Customer confirmed shipment' },
  DISPATCHED: { label: 'Dispatched', color: 'info', description: 'Dispatched to carrier' },
  IN_TRANSIT: { label: 'In Transit', color: 'primary', description: 'Shipment is in transit' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'info', description: 'Final delivery in progress' },
  DELIVERED: { label: 'Delivered', color: 'success', description: 'Successfully delivered' },
  CANCELLED: { label: 'Cancelled', color: 'destructive', description: 'Shipment cancelled' },
  ON_HOLD: { label: 'On Hold', color: 'warning', description: 'Shipment on hold' },
  EXCEPTION: { label: 'Exception', color: 'destructive', description: 'Exception occurred' },
};

export const TRIP_STATUS_CONFIG: Record<string, { label: string; color: string; description: string }> = {
  PLANNED: { label: 'Planned', color: 'secondary', description: 'Trip is planned' },
  DISPATCHED: { label: 'Dispatched', color: 'info', description: 'Trip dispatched to driver' },
  EN_ROUTE_TO_PICKUP: { label: 'En Route to Pickup', color: 'info', description: 'Driver heading to pickup' },
  AT_PICKUP: { label: 'At Pickup', color: 'warning', description: 'Driver at pickup location' },
  LOADING: { label: 'Loading', color: 'warning', description: 'Loading cargo' },
  IN_TRANSIT: { label: 'In Transit', color: 'primary', description: 'Trip in progress' },
  AT_DELIVERY: { label: 'At Delivery', color: 'warning', description: 'Driver at delivery location' },
  UNLOADING: { label: 'Unloading', color: 'warning', description: 'Unloading cargo' },
  COMPLETED: { label: 'Completed', color: 'success', description: 'Trip completed' },
  CANCELLED: { label: 'Cancelled', color: 'destructive', description: 'Trip cancelled' },
  ON_HOLD: { label: 'On Hold', color: 'warning', description: 'Trip on hold' },
  EXCEPTION: { label: 'Exception', color: 'destructive', description: 'Exception occurred' },
};

export const LOAD_OFFER_STATUS_CONFIG: Record<string, { label: string; color: string; description: string }> = {
  DRAFT: { label: 'Draft', color: 'secondary', description: 'Load offer is being prepared' },
  OPEN: { label: 'Open', color: 'success', description: 'Accepting bids' },
  CLOSED: { label: 'Closed', color: 'warning', description: 'Bidding closed' },
  AWARDED: { label: 'Awarded', color: 'primary', description: 'Awarded to vendor' },
  CANCELLED: { label: 'Cancelled', color: 'destructive', description: 'Load offer cancelled' },
  EXPIRED: { label: 'Expired', color: 'secondary', description: 'Load offer expired' },
};

export const BID_STATUS_CONFIG: Record<string, { label: string; color: string; description: string }> = {
  PENDING: { label: 'Pending', color: 'warning', description: 'Awaiting response' },
  ACCEPTED: { label: 'Accepted', color: 'success', description: 'Bid accepted' },
  REJECTED: { label: 'Rejected', color: 'destructive', description: 'Bid rejected' },
  WITHDRAWN: { label: 'Withdrawn', color: 'secondary', description: 'Bid withdrawn by vendor' },
  EXPIRED: { label: 'Expired', color: 'secondary', description: 'Bid expired' },
};

export const INVOICE_STATUS_CONFIG: Record<string, { label: string; color: string; description: string }> = {
  DRAFT: { label: 'Draft', color: 'secondary', description: 'Invoice is being prepared' },
  SENT: { label: 'Sent', color: 'info', description: 'Invoice sent to customer' },
  VIEWED: { label: 'Viewed', color: 'warning', description: 'Invoice viewed by customer' },
  PARTIALLY_PAID: { label: 'Partially Paid', color: 'warning', description: 'Partially paid' },
  PAID: { label: 'Paid', color: 'success', description: 'Fully paid' },
  OVERDUE: { label: 'Overdue', color: 'destructive', description: 'Payment overdue' },
  CANCELLED: { label: 'Cancelled', color: 'secondary', description: 'Invoice cancelled' },
  REFUNDED: { label: 'Refunded', color: 'secondary', description: 'Invoice refunded' },
};

export const ALERT_SEVERITY_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  LOW: { label: 'Low', color: 'secondary', icon: 'info' },
  MEDIUM: { label: 'Medium', color: 'warning', icon: 'alert-triangle' },
  HIGH: { label: 'High', color: 'destructive', icon: 'alert-circle' },
  CRITICAL: { label: 'Critical', color: 'destructive', icon: 'alert-octagon' },
};

export const VEHICLE_TYPES = [
  { id: 'vt1', name: 'Sprinter Van', code: 'SPRINTER', maxWeight: 1500 },
  { id: 'vt2', name: 'Box Truck', code: 'BOX_TRUCK', maxWeight: 5000 },
  { id: 'vt3', name: 'Straight Truck', code: 'STRAIGHT_TRUCK', maxWeight: 12000 },
  { id: 'vt4', name: 'Semi Truck', code: 'SEMI_TRUCK', maxWeight: 25000 },
  { id: 'vt5', name: 'Flatbed', code: 'FLATBED', maxWeight: 40000 },
  { id: 'vt6', name: 'Refrigerated Truck', code: 'REEFER', maxWeight: 20000 },
  { id: 'vt7', name: 'Tanker', code: 'TANKER', maxWeight: 30000 },
  { id: 'vt8', name: 'Container Truck', code: 'CONTAINER', maxWeight: 30000 },
];

export const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
];

export const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'MX', name: 'Mexico' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'IN', name: 'India' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'AU', name: 'Australia' },
];

export const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Australia/Sydney',
];

export const SERVICE_TYPES = [
  'Standard',
  'Express',
  'Same Day',
  'Next Day',
  'Economy',
  'White Glove',
  'LTL',
  'FTL',
];

export const NAVIGATION_ITEMS = {
  admin: [
    { label: 'Dashboard', href: '/', icon: 'layout-dashboard' },
    { label: 'Shipments', href: '/shipments', icon: 'package' },
    { label: 'Trips', href: '/trips', icon: 'truck' },
    { label: 'Marketplace', href: '/marketplace', icon: 'store' },
    { label: 'Vendors', href: '/vendors', icon: 'building-2' },
    { label: 'Fleet', href: '/fleet', icon: 'car' },
    { label: 'Customers', href: '/customers', icon: 'users' },
    { label: 'Billing', href: '/billing', icon: 'receipt' },
    { label: 'Analytics', href: '/analytics', icon: 'bar-chart-3' },
    { label: 'Settings', href: '/settings', icon: 'settings' },
  ],
  vendor: [
    { label: 'Dashboard', href: '/', icon: 'layout-dashboard' },
    { label: 'Load Board', href: '/marketplace', icon: 'store' },
    { label: 'My Trips', href: '/trips', icon: 'truck' },
    { label: 'My Fleet', href: '/fleet', icon: 'car' },
    { label: 'My Drivers', href: '/drivers', icon: 'users' },
    { label: 'Settlements', href: '/settlements', icon: 'wallet' },
    { label: 'Profile', href: '/profile', icon: 'user' },
  ],
  shipper: [
    { label: 'Dashboard', href: '/', icon: 'layout-dashboard' },
    { label: 'My Shipments', href: '/shipments', icon: 'package' },
    { label: 'Track', href: '/track', icon: 'map-pin' },
    { label: 'Book Shipment', href: '/book', icon: 'plus-circle' },
    { label: 'Invoices', href: '/invoices', icon: 'receipt' },
    { label: 'Profile', href: '/profile', icon: 'user' },
  ],
  dispatcher: [
    { label: 'Dashboard', href: '/', icon: 'layout-dashboard' },
    { label: 'Dispatch Board', href: '/dispatch', icon: 'layout-grid' },
    { label: 'Shipments', href: '/shipments', icon: 'package' },
    { label: 'Trips', href: '/trips', icon: 'truck' },
    { label: 'Marketplace', href: '/marketplace', icon: 'store' },
    { label: 'Vehicles', href: '/fleet', icon: 'car' },
    { label: 'Drivers', href: '/drivers', icon: 'users' },
  ],
};
