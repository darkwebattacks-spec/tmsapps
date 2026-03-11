import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Shield } from 'lucide-react';

export default function SuperAdminSignupPage() {
  return (
    <RoleSignupForm
      role="SUPER_ADMIN"
      roleTitle="Super Admin"
      roleDescription="Platform Administrator with full system access"
      icon={<Shield className="h-8 w-8 text-white" />}
      accentColor="bg-purple-500"
    />
  );
}
