import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Radio } from 'lucide-react';

export default function DispatcherSignupPage() {
  return (
    <RoleSignupForm
      role="DISPATCHER"
      roleTitle="Dispatcher"
      roleDescription="Dispatch operations and fleet management"
      icon={<Radio className="h-8 w-8 text-white" />}
      accentColor="bg-green-500"
    />
  );
}
