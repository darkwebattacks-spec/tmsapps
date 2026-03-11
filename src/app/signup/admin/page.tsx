import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Users } from 'lucide-react';

export default function AdminSignupPage() {
  return (
    <RoleSignupForm
      role="ADMIN"
      roleTitle="Administrator"
      roleDescription="Tenant Administrator with full access"
      icon={<Users className="h-8 w-8 text-white" />}
      accentColor="bg-blue-500"
    />
  );
}
