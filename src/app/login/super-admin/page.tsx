import { RoleLoginForm } from '@/components/auth/role-login-form';
import { Shield } from 'lucide-react';

export default function SuperAdminLoginPage() {
  return (
    <RoleLoginForm
      role="SUPER_ADMIN"
      roleTitle="Super Admin"
      roleDescription="Platform Administrator with full system access"
      icon={<Shield className="h-8 w-8 text-white" />}
      accentColor="bg-purple-500"
      demoEmail="superadmin@tms.com"
    />
  );
}
