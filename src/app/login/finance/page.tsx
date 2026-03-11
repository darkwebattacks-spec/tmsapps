import { RoleLoginForm } from '@/components/auth/role-login-form';
import { DollarSign } from 'lucide-react';

export default function FinanceLoginPage() {
  return (
    <RoleLoginForm
      role="FINANCE"
      roleTitle="Finance Manager"
      roleDescription="Finance and billing management access"
      icon={<DollarSign className="h-8 w-8 text-white" />}
      accentColor="bg-yellow-500"
      demoEmail="finance@demo.com"
    />
  );
}
