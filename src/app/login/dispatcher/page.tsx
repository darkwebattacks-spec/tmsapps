import { RoleLoginForm } from '@/components/auth/role-login-form';
import { Radio } from 'lucide-react';

export default function DispatcherLoginPage() {
  return (
    <RoleLoginForm
      role="DISPATCHER"
      roleTitle="Dispatcher"
      roleDescription="Dispatch operations and fleet management"
      icon={<Radio className="h-8 w-8 text-white" />}
      accentColor="bg-green-500"
      demoEmail="dispatcher@demo.com"
    />
  );
}
