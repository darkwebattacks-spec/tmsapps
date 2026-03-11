'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { getRoleNavigation, getRedirectPath } from '@/config/roles';
import {
  LayoutDashboard,
  Package,
  Truck,
  Store,
  Building2,
  Car,
  Users,
  Receipt,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  User,
  Radio,
  ClipboardList,
  DollarSign,
  FileText,
  Plus,
  MapPin,
  CreditCard,
  FileCheck,
  Building,
  AlertCircle,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

// Map icon names to components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'LayoutDashboard': LayoutDashboard,
  'Package': Package,
  'Truck': Truck,
  'Store': Store,
  'Building2': Building2,
  'Car': Car,
  'Users': Users,
  'Receipt': Receipt,
  'BarChart3': BarChart3,
  'Settings': Settings,
  'Radio': Radio,
  'ClipboardList': ClipboardList,
  'DollarSign': DollarSign,
  'FileText': FileText,
  'Plus': Plus,
  'MapPin': MapPin,
  'CreditCard': CreditCard,
  'FileCheck': FileCheck,
  'Building': Building,
  'User': User,
  'AlertCircle': AlertCircle,
};

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar, user, isAuthenticated } = useAppStore();

  // Get user's role from the user object
  const userRole = user && (user as { roles?: { code: string }[] }).roles?.[0]?.code || null;

  // Get role-based navigation items
  const navItems = userRole ? getRoleNavigation(userRole) : [];

  // Get redirect path for the user's role
  const dashboardPath = userRole ? getRedirectPath(userRole) : '/login';

  // Determine if current path is the dashboard for this role
  const isDashboardActive = pathname === dashboardPath;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r border-border bg-card transition-all duration-300',
          // Mobile: always full width when open, hidden when closed
          sidebarOpen ? 'w-64 translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-16'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            {sidebarOpen && (
              <Link href={dashboardPath} className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                  <Truck className="h-4 w-4" />
                </div>
                <span className="text-lg font-semibold">TMS Platform</span>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8"
            >
              {sidebarOpen ? (
                <>
                  <X className="h-4 w-4 lg:hidden" />
                  <ChevronLeft className="h-4 w-4 hidden lg:block" />
                </>
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="space-y-1">
              {/* Dashboard link first */}
              <Link
                href={dashboardPath}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isDashboardActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  !sidebarOpen && 'justify-center px-2'
                )}
                title={!sidebarOpen ? 'Dashboard' : undefined}
              >
                <LayoutDashboard className="h-5 w-5 shrink-0" />
                {sidebarOpen && <span>Dashboard</span>}
              </Link>

              {/* Role-based navigation items */}
              {navItems.map((item) => {
                // Skip dashboard as we already added it
                if (item.href === dashboardPath) return null;

                const Icon = iconMap[item.icon] || LayoutDashboard;
                // Fix: Only match subpaths when followed by '/' to avoid false positives
                // e.g., /dispatcher should not match /dispatch
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                      !sidebarOpen && 'justify-center px-2'
                    )}
                    title={!sidebarOpen ? item.title : undefined}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {sidebarOpen && (
                      <span className="flex items-center gap-2">
                        {item.title}
                        {item.badge && (
                          <span className="ml-auto rounded-full bg-primary/20 px-2 py-0.5 text-xs">
                            {item.badge}
                          </span>
                        )}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          {/* User Footer */}
          <div className="border-t border-border p-4">
            {sidebarOpen ? (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium">
                    {user?.firstName && user?.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user?.email || 'User'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {userRole ? userRole.replace(/_/g, ' ') : 'Unknown Role'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
