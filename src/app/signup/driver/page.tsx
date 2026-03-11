import { RoleSignupForm } from '@/components/auth/role-signup-form';
import { Car } from 'lucide-react';

export default function DriverSignupPage() {
  return (
    <RoleSignupForm
      role="DRIVER"
      roleTitle="Driver"
      roleDescription="Driver app for trip management and navigation"
      icon={<Car className="h-8 w-8 text-white" />}
      accentColor="bg-cyan-500"
    />
  );
}
