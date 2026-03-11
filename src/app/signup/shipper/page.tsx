import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Package } from 'lucide-react';

export default function ShipperSignupPage() {
  return (
    <RoleSignupForm
      role="SHIPPER"
      roleTitle="Shipper"
      roleDescription="Shipper portal for booking and tracking shipments"
      icon={<Package className="h-8 w-8 text-white" />}
      accentColor="bg-pink-500"
    />
  );
}
