import { RoleLoginForm } from '@/components/auth/role-login-form';
import { Users } from 'lucide-react';

export default function AdminLoginPage() {
  return (
    <RoleLoginForm
      role="ADMIN"
      roleTitle="Administrator"
      roleDescription="Tenant Administrator with full access"
      icon={<Users className="h-8 w-8 text-white" />}
      accentColor="bg-blue-500"
      demoEmail="admin@demo.com"
    />
  );
}
