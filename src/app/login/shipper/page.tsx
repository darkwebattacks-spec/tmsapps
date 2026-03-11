import { RoleLoginForm } from '@/components/auth/role-login-form';
import { Package } from 'lucide-react';

export default function ShipperLoginPage() {
  return (
    <RoleLoginForm
      role="SHIPPER"
      roleTitle="Shipper"
      roleDescription="Shipper portal for booking and tracking shipments"
      icon={<Package className="h-8 w-8 text-white" />}
      accentColor="bg-pink-500"
      demoEmail="shipper@demo.com"
    />
  );
}
