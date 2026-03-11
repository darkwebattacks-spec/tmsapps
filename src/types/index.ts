// TMS Platform Types

// ============================================
// Core Types
// ============================================

export type TenantStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type EntityStatus = 'ACTIVE' | 'INACTIVE';
export type VendorStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'BLACKLISTED';
export type DriverStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'BLACKLISTED';
export type VehicleStatus = 'ACTIVE' | 'MAINTENANCE' | 'OUT_OF_SERVICE' | 'SOLD';
export type DocStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';

// ============================================
// Shipment Types
// ============================================

export type ShipmentStatus = 
  | 'DRAFT' 
  | 'PENDING' 
  | 'QUOTED' 
  | 'CONFIRMED' 
  | 'DISPATCHED' 
  | 'IN_TRANSIT' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'CANCELLED' 
  | 'ON_HOLD' 
  | 'EXCEPTION';

export type ShipmentPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type StopType = 'PICKUP' | 'DELIVERY' | 'TRANSFER' | 'WAREHOUSE';
export type StopStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'SKIPPED';

// ============================================
// Trip Types
// ============================================

export type TripStatus = 
  | 'PLANNED' 
  | 'DISPATCHED' 
  | 'EN_ROUTE_TO_PICKUP' 
  | 'AT_PICKUP' 
  | 'LOADING' 
  | 'IN_TRANSIT' 
  | 'AT_DELIVERY' 
  | 'UNLOADING' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'ON_HOLD' 
  | 'EXCEPTION';

export type TripEventType = 
  | 'DISPATCHED' 
  | 'PICKED_UP' 
  | 'IN_TRANSIT' 
  | 'STOP_ARRIVED' 
  | 'STOP_DEPARTED' 
  | 'DELIVERED' 
  | 'DELAYED' 
  | 'EXCEPTION' 
  | 'CANCELLED' 
  | 'NOTE';

// ============================================
// Marketplace Types
// ============================================

export type LoadOfferStatus = 'DRAFT' | 'OPEN' | 'CLOSED' | 'AWARDED' | 'CANCELLED' | 'EXPIRED';
export type LoadVisibility = 'PUBLIC' | 'PRIVATE' | 'SELECTED_VENDORS';
export type BidStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'EXPIRED';

// ============================================
// Billing Types
// ============================================

export type InvoiceType = 'CUSTOMER_INVOICE' | 'VENDOR_SETTLEMENT' | 'PLATFORM_COMMISSION' | 'CREDIT_NOTE' | 'DEBIT_NOTE';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'VIEWED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED' | 'REFUNDED';
export type PaymentMethod = 'CREDIT_CARD' | 'BANK_TRANSFER' | 'CASH' | 'CHECK' | 'WIRE_TRANSFER' | 'OTHER';
export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'CANCELLED';
export type PayoutStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
export type SettlementStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'PARTIAL' | 'DISPUTED';

// ============================================
// Alert Types
// ============================================

export type AlertType = 
  | 'ROUTE_DEVIATION' 
  | 'DELAY' 
  | 'GEOFENCE_ENTRY' 
  | 'GEOFENCE_EXIT' 
  | 'SPEED_VIOLATION' 
  | 'STOP_EXCEEDED' 
  | 'DOCUMENT_EXPIRY' 
  | 'MAINTENANCE_DUE' 
  | 'COMPLIANCE_ISSUE' 
  | 'OTHER';

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// ============================================
// Entity Interfaces
// ============================================

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  customDomain?: string;
  planId: string;
  status: TenantStatus;
  trialEndsAt?: Date;
  billingEmail?: string;
  taxId?: string;
  currency: string;
  timezone: string;
  locale: string;
  logoUrl?: string;
  primaryColor?: string;
  features?: Record<string, boolean>;
  settings?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  tenantId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
  status: UserStatus;
  emailVerified?: Date;
  lastLoginAt?: Date;
  preferences?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  tenant?: Tenant;
  roles?: Role[];
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description?: string;
  isSystem: boolean;
  permissions?: Permission[];
}

export interface Permission {
  id: string;
  module: string;
  action: string;
  resource: string;
  description?: string;
}

export interface Shipper {
  id: string;
  tenantId: string;
  userId?: string;
  companyName: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  taxId?: string;
  creditLimit: number;
  creditUsed: number;
  paymentTerms: number;
  rating: number;
  totalShipments: number;
  status: EntityStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vendor {
  id: string;
  tenantId: string;
  userId?: string;
  companyName: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  taxId?: string;
  bankName?: string;
  bankAccount?: string;
  bankRouting?: string;
  rating: number;
  totalTrips: number;
  completedTrips: number;
  onTimeRate: number;
  complianceScore: number;
  status: VendorStatus;
  verifiedAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vehicle {
  id: string;
  tenantId: string;
  vendorId?: string;
  fleetId?: string;
  vehicleTypeId: string;
  registrationNo: string;
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
  color?: string;
  capacity?: number;
  volumeCapacity?: number;
  fuelType?: string;
  gpsDeviceId?: string;
  status: VehicleStatus;
  lastLocationLat?: number;
  lastLocationLng?: number;
  lastLocationAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  vehicleType?: VehicleType;
  vendor?: Vendor;
}

export interface VehicleType {
  id: string;
  name: string;
  code: string;
  description?: string;
  maxWeight?: number;
  maxVolume?: number;
  length?: number;
  width?: number;
  height?: number;
  iconUrl?: string;
  isActive: boolean;
}

export interface Driver {
  id: string;
  tenantId: string;
  vendorId?: string;
  fleetId?: string;
  userId?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  licenseNumber?: string;
  licenseExpiry?: Date;
  licenseClass?: string;
  dateOfBirth?: Date;
  emergencyContact?: string;
  rating: number;
  totalTrips: number;
  completedTrips: number;
  onTimeRate: number;
  status: DriverStatus;
  verifiedAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  vendor?: Vendor;
}

export interface Shipment {
  id: string;
  tenantId: string;
  shipmentNumber: string;
  shipperId?: string;
  customerId?: string;
  contractId?: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  serviceType?: string;
  description?: string;
  specialInstructions?: string;
  hazardous: boolean;
  hazardousDetails?: string;
  temperature?: number;
  temperatureUnit?: string;
  value?: number;
  currency: string;
  insuranceRequired: boolean;
  totalWeight?: number;
  totalVolume?: number;
  totalPieces?: number;
  estimatedDistance?: number;
  estimatedDuration?: number;
  actualDistance?: number;
  actualDuration?: number;
  pickupDate?: Date;
  deliveryDate?: Date;
  actualPickupDate?: Date;
  actualDeliveryDate?: Date;
  createdById?: string;
  assignedToId?: string;
  notes?: string;
  tags?: string;
  createdAt: Date;
  updatedAt: Date;
  shipper?: Shipper;
  stops?: ShipmentStop[];
  items?: ShipmentItem[];
  trips?: Trip[];
}

export interface ShipmentStop {
  id: string;
  shipmentId: string;
  sequence: number;
  type: StopType;
  locationName?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  lat?: number;
  lng?: number;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  instructions?: string;
  plannedDate?: Date;
  plannedTimeFrom?: string;
  plannedTimeTo?: string;
  actualDate?: Date;
  actualTime?: string;
  status: StopStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShipmentItem {
  id: string;
  shipmentId: string;
  description: string;
  quantity: number;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  volume?: number;
  isStackable: boolean;
  isFragile: boolean;
  isHazardous: boolean;
  temperatureMin?: number;
  temperatureMax?: number;
  value?: number;
  barcode?: string;
  reference?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoadOffer {
  id: string;
  tenantId: string;
  shipmentId?: string;
  title: string;
  description?: string;
  pickupLocation: string;
  pickupCity: string;
  pickupState: string;
  pickupCountry: string;
  pickupLat?: number;
  pickupLng?: number;
  pickupDate: Date;
  pickupTimeFrom?: string;
  pickupTimeTo?: string;
  deliveryLocation: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryCountry: string;
  deliveryLat?: number;
  deliveryLng?: number;
  deliveryDate: Date;
  deliveryTimeFrom?: string;
  deliveryTimeTo?: string;
  vehicleTypeId?: string;
  weight?: number;
  volume?: number;
  pieces?: number;
  distance?: number;
  estimatedDuration?: number;
  baseRate?: number;
  currency: string;
  minBidAmount?: number;
  maxBidAmount?: number;
  autoAcceptThreshold?: number;
  status: LoadOfferStatus;
  expiresAt?: Date;
  visibility: LoadVisibility;
  allowedVendorIds?: string;
  awardedVendorId?: string;
  awardedBidId?: string;
  awardedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  bids?: Bid[];
}

export interface Bid {
  id: string;
  tenantId: string;
  loadOfferId: string;
  vendorId: string;
  amount: number;
  currency: string;
  proposedPickupTime?: Date;
  proposedDeliveryTime?: Date;
  vehicleId?: string;
  driverId?: string;
  notes?: string;
  status: BidStatus;
  validUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
  vendor?: Vendor;
  vehicle?: Vehicle;
  driver?: Driver;
}

export interface Trip {
  id: string;
  tenantId: string;
  shipmentId?: string;
  loadOfferId?: string;
  vendorId: string;
  vehicleId: string;
  driverId: string;
  tripNumber: string;
  status: TripStatus;
  plannedStartTime?: Date;
  plannedEndTime?: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  plannedDistance?: number;
  plannedDuration?: number;
  actualDistance?: number;
  actualDuration?: number;
  originLocation?: string;
  originLat?: number;
  originLng?: number;
  destinationLocation?: string;
  destinationLat?: number;
  destinationLng?: number;
  totalWeight?: number;
  totalVolume?: number;
  rate?: number;
  currency: string;
  fuelCost?: number;
  tollCost?: number;
  otherCosts?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  vendor?: Vendor;
  vehicle?: Vehicle;
  driver?: Driver;
  stops?: TripStop[];
  locationEvents?: LocationEvent[];
}

export interface TripStop {
  id: string;
  tripId: string;
  sequence: number;
  type: StopType;
  locationName?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  lat?: number;
  lng?: number;
  contactName?: string;
  contactPhone?: string;
  instructions?: string;
  plannedDate?: Date;
  plannedTimeFrom?: string;
  plannedTimeTo?: string;
  actualArrivalTime?: Date;
  actualDepartureTime?: Date;
  status: StopStatus;
  distanceFromStart?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LocationEvent {
  id: string;
  tenantId: string;
  tripId?: string;
  driverId?: string;
  vehicleId?: string;
  lat: number;
  lng: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  accuracy?: number;
  batteryLevel?: number;
  isGpsValid: boolean;
  recordedAt: Date;
  createdAt: Date;
}

export interface Invoice {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  customerId?: string;
  vendorId?: string;
  type: InvoiceType;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  paidAmount: number;
  notes?: string;
  terms?: string;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  items?: InvoiceItem[];
  payments?: Payment[];
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  reference?: string;
  createdAt: Date;
}

export interface Payment {
  id: string;
  tenantId: string;
  invoiceId?: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  transactionId?: string;
  status: PaymentStatus;
  paidAt?: Date;
  notes?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Alert {
  id: string;
  tenantId: string;
  tripId?: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  resolvedAt?: Date;
  createdAt: Date;
}

// ============================================
// API Types
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardStats {
  totalShipments: number;
  activeTrips: number;
  totalRevenue: number;
  activeVehicles: number;
  pendingBids: number;
  openAlerts: number;
  shipmentsGrowth: number;
  revenueGrowth: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

// ============================================
// Form Types
// ============================================

export interface LoginCredentials {
  email: string;
  password: string;
  tenantSlug?: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
  phone?: string;
}

export interface ShipmentFormData {
  shipperId?: string;
  customerId?: string;
  priority: ShipmentPriority;
  serviceType?: string;
  description?: string;
  specialInstructions?: string;
  hazardous: boolean;
  hazardousDetails?: string;
  value?: number;
  currency: string;
  insuranceRequired: boolean;
  totalWeight?: number;
  totalVolume?: number;
  totalPieces?: number;
  pickupDate?: Date;
  deliveryDate?: Date;
  notes?: string;
  stops: Partial<ShipmentStop>[];
  items: Partial<ShipmentItem>[];
}

export interface LoadOfferFormData {
  title: string;
  description?: string;
  pickupLocation: string;
  pickupCity: string;
  pickupState: string;
  pickupCountry: string;
  pickupLat?: number;
  pickupLng?: number;
  pickupDate: Date;
  deliveryLocation: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryCountry: string;
  deliveryLat?: number;
  deliveryLng?: number;
  deliveryDate: Date;
  vehicleTypeId?: string;
  weight?: number;
  volume?: number;
  baseRate?: number;
  minBidAmount?: number;
  maxBidAmount?: number;
  expiresAt?: Date;
  visibility: LoadVisibility;
}

export interface BidFormData {
  amount: number;
  proposedPickupTime?: Date;
  proposedDeliveryTime?: Date;
  vehicleId?: string;
  driverId?: string;
  notes?: string;
}
