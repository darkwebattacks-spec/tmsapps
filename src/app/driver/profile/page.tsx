'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Car,
  Truck,
  Calendar,
  Star,
  Clock,
  CheckCircle,
  Edit2,
  Save,
  X,
  Shield,
  Award,
  Route,
} from 'lucide-react';
import type { DriverStatus } from '@/types';

// Loading screen component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="space-y-4 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    </div>
  );
}

// Mock profile data
const mockProfile = {
  id: 'DRV-001',
  firstName: 'John',
  lastName: 'Smith',
  email: 'john.smith@email.com',
  phone: '+1 (555) 123-4567',
  address: '123 Main Street',
  city: 'Los Angeles',
  state: 'CA',
  country: 'USA',
  postalCode: '90001',
  dateOfBirth: '1985-06-15',
  licenseNumber: 'D1234567',
  licenseClass: 'Class A CDL',
  licenseExpiry: '2026-05-15',
  emergencyContact: 'Jane Smith - +1 (555) 987-6543',
  vendor: {
    id: 'VND-001',
    name: 'FastFreight Logistics',
  },
  status: 'ACTIVE' as DriverStatus,
  rating: 4.8,
  totalTrips: 156,
  completedTrips: 148,
  onTimeRate: 96.5,
  verifiedAt: '2023-01-15',
  joinedAt: '2022-06-01',
  certifications: [
    { name: 'Hazmat Endorsement', expiresAt: '2025-06-15', verified: true },
    { name: 'Tanker Endorsement', expiresAt: '2025-08-20', verified: true },
    { name: 'Doubles/Triples', expiresAt: '2025-12-01', verified: true },
  ],
  currentVehicle: {
    id: 'VEH-001',
    registrationNo: 'ABC 1234',
    type: 'Semi-Truck',
    make: 'Freightliner',
    model: 'Cascadia',
    year: 2022,
  },
  stats: {
    totalMiles: 245000,
    thisMonthMiles: 12500,
    thisWeekMiles: 2800,
    accidents: 0,
    violations: 0,
  },
};

export default function DriverProfilePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(mockProfile);

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login/driver');
      return;
    }
    if (userRole && userRole !== 'DRIVER') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || (userRole && userRole !== 'DRIVER')) {
    return null;
  }

  const handleSave = () => {
    // In a real app, this would save to the API
    setIsEditing(false);
  };

  const handleCancel = () => {
    setProfile(mockProfile);
    setIsEditing(false);
  };

  const statusConfig: Record<DriverStatus, { label: string; color: string; bgColor: string }> = {
    PENDING: { label: 'Pending Verification', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    ACTIVE: { label: 'Active', color: 'text-green-600', bgColor: 'bg-green-100' },
    INACTIVE: { label: 'Inactive', color: 'text-gray-600', bgColor: 'bg-gray-100' },
    SUSPENDED: { label: 'Suspended', color: 'text-red-600', bgColor: 'bg-red-100' },
    BLACKLISTED: { label: 'Blacklisted', color: 'text-red-700', bgColor: 'bg-red-200' },
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
            <p className="text-muted-foreground">
              View and manage your driver profile information
            </p>
          </div>
          <Button 
            variant={isEditing ? "destructive" : "outline"}
            onClick={() => isEditing ? handleCancel() : setIsEditing(true)}
          >
            {isEditing ? (
              <>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </>
            ) : (
              <>
                <Edit2 className="mr-2 h-4 w-4" />
                Edit Profile
              </>
            )}
          </Button>
        </div>

        {/* Profile Header Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatarUrl} alt={`${profile.firstName} ${profile.lastName}`} />
                <AvatarFallback className="text-2xl">
                  {profile.firstName[0]}{profile.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h2>
                  <Badge className={statusConfig[profile.status].bgColor}>
                    <span className={statusConfig[profile.status].color}>
                      {statusConfig[profile.status].label}
                    </span>
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-4 text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    <span>{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    <span>{profile.phone}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{profile.city}, {profile.state}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Driver since {new Date(profile.joinedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}</span>
                  {profile.verifiedAt && (
                    <>
                      <Separator orientation="vertical" className="h-4" />
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-green-600">Verified</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 md:text-right">
                <div className="flex items-center gap-2 md:justify-end">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  <span className="text-xl font-bold">{profile.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">rating</span>
                </div>
                <p className="text-sm text-muted-foreground">{profile.totalTrips} total trips</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Personal Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Your personal details and contact information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={profile.firstName}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={profile.lastName}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={profile.address}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={profile.city}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={profile.state}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      value={profile.postalCode}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, postalCode: e.target.value })}
                    />
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="emergencyContact">Emergency Contact</Label>
                  <Input
                    id="emergencyContact"
                    value={profile.emergencyContact}
                    disabled={!isEditing}
                    onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* License Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5" />
                  License Information
                </CardTitle>
                <CardDescription>Your driver&apos;s license details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>License Number</Label>
                    <p className="font-medium">{profile.licenseNumber}</p>
                  </div>
                  <div className="space-y-2">
                    <Label>License Class</Label>
                    <p className="font-medium">{profile.licenseClass}</p>
                  </div>
                  <div className="space-y-2">
                    <Label>License Expiry</Label>
                    <p className="font-medium">{new Date(profile.licenseExpiry).toLocaleDateString()}</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <p className="font-medium">{new Date(profile.dateOfBirth).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Vehicle */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Current Vehicle
                </CardTitle>
                <CardDescription>Vehicle currently assigned to you</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <Truck className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{profile.currentVehicle.make} {profile.currentVehicle.model}</h3>
                    <p className="text-sm text-muted-foreground">
                      {profile.currentVehicle.year} • {profile.currentVehicle.registrationNo}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {profile.currentVehicle.type}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Stats & Certifications */}
          <div className="space-y-6">
            {/* Performance Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Completed Trips</span>
                  <span className="font-bold">{profile.completedTrips}/{profile.totalTrips}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">On-Time Rate</span>
                  <span className="font-bold text-green-600">{profile.onTimeRate}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Miles</span>
                  <span className="font-bold">{profile.stats.totalMiles.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">This Month</span>
                  <span className="font-medium">{profile.stats.thisMonthMiles.toLocaleString()} mi</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">This Week</span>
                  <span className="font-medium">{profile.stats.thisWeekMiles.toLocaleString()} mi</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-green-600">
                  <span className="text-muted-foreground">Accidents</span>
                  <span className="font-bold">{profile.stats.accidents}</span>
                </div>
                <div className="flex items-center justify-between text-green-600">
                  <span className="text-muted-foreground">Violations</span>
                  <span className="font-bold">{profile.stats.violations}</span>
                </div>
              </CardContent>
            </Card>

            {/* Certifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Certifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {profile.certifications.map((cert, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      {cert.verified ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-600" />
                      )}
                      <span className="text-sm">{cert.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Exp: {new Date(cert.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Vendor Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Route className="h-5 w-5" />
                  Employer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{profile.vendor.name}</p>
                    <p className="text-sm text-muted-foreground">Vendor ID: {profile.vendor.id}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Save Button (when editing) */}
            {isEditing && (
              <Button className="w-full" onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
