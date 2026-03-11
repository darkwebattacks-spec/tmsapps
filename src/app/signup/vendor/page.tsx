import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Building2 } from 'lucide-react';

export default function VendorSignupPage() {
  return (
    <RoleSignupForm
      role="VENDOR"
      roleTitle="Vendor"
      roleDescription="Vendor portal for carriers and transport companies"
      icon={<Building2 className="h-8 w-8 text-white" />}
      accentColor="bg-orange-500"
    />
  );
}
