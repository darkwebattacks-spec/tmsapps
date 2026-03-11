import { Badge, BadgeProps } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getStatusConfig, StatusCategory } from '@/lib/status-config';

interface StatusBadgeProps {
  status: string;
  category: StatusCategory;
  className?: string;
}

export function StatusBadge({ status, category, className }: StatusBadgeProps) {
  const config = getStatusConfig(status, category);
  
  return (
    <Badge 
      variant={config.variant} 
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}

// Convenience components for specific categories
export function TripStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="trip" className={className} />;
}

export function ShipmentStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="shipment" className={className} />;
}

export function VehicleStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="vehicle" className={className} />;
}

export function DriverStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="driver" className={className} />;
}

export function VendorStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="vendor" className={className} />;
}

export function PaymentStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="payment" className={className} />;
}

export function InvoiceStatusBadge({ status, className }: { status: string; className?: string }) {
  return <StatusBadge status={status} category="invoice" className={className} />;
}

export function PriorityBadge({ status, className }: { status: string; className?: string }) {
  const config = getStatusConfig(status, 'trip'); // Use trip as base for priority
  return <Badge variant={config.variant} className={className}>{config.label}</Badge>;
}
