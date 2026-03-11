'use client';

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  variant?: 'page' | 'inline';
  text?: string;
  className?: string;
}

export function LoadingSpinner({ 
  variant = 'inline', 
  text,
  className 
}: LoadingSpinnerProps) {
  const spinner = (
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  );

  if (variant === 'page') {
    return (
      <div className={cn('min-h-screen flex items-center justify-center bg-background', className)}>
        <div className="flex flex-col items-center gap-4">
          {spinner}
          {text && <p className="text-sm text-muted-foreground">{text}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center py-8', className)}>
      {spinner}
    </div>
  );
}
