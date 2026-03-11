'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { ShipmentForm } from '@/components/shipments/shipment-form';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function NewShipmentPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: unknown) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create shipment');
      }

      const result = await response.json();
      toast.success('Shipment created successfully');
      router.push(`/shipments/${result.data.id}`);
    } catch {
      toast.error('Failed to create shipment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">New Shipment</h1>
            <p className="text-muted-foreground">
              Create a new shipment with pickup and delivery details
            </p>
          </div>
        </div>

        {/* Form */}
        <ShipmentForm 
          onSubmit={handleSubmit} 
          onCancel={() => router.push('/shipments')}
        />
      </div>
    </MainLayout>
  );
}
