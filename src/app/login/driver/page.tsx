import { RoleLoginForm } from '@/components/auth/role-login-form';
import { Car } from 'lucide-react';

export default function DriverLoginPage() {
  return (
    <RoleLoginForm
      role="DRIVER"
      roleTitle="Driver"
      roleDescription="Driver app for trip management and navigation"
      icon={<Car className="h-8 w-8 text-white" />}
      accentColor="bg-cyan-500"
      demoEmail="driver@demo.com"
    />
  );
}
