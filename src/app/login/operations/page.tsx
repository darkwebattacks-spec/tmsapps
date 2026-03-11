import { RoleLoginForm } from '@/components/auth/role-login-form';
import { Settings } from 'lucide-react';

export default function OperationsLoginPage() {
  return (
    <RoleLoginForm
      role="OPERATIONS"
      roleTitle="Operations Manager"
      roleDescription="Operations management and logistics coordination"
      icon={<Settings className="h-8 w-8 text-white" />}
      accentColor="bg-indigo-500"
      demoEmail="operations@demo.com"
    />
  );
}
