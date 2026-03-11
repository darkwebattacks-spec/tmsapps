import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Settings } from 'lucide-react';

export default function OperationsSignupPage() {
  return (
    <RoleSignupForm
      role="OPERATIONS"
      roleTitle="Operations Manager"
      roleDescription="Operations management and logistics coordination"
      icon={<Settings className="h-8 w-8 text-white" />}
      accentColor="bg-indigo-500"
    />
  );
}
