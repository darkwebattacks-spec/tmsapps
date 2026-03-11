import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { DollarSign } from 'lucide-react';

export default function FinanceSignupPage() {
  return (
    <RoleSignupForm
      role="FINANCE"
      roleTitle="Finance Manager"
      roleDescription="Finance and billing management access"
      icon={<DollarSign className="h-8 w-8 text-white" />}
      accentColor="bg-yellow-500"
    />
  );
}
