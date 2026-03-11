import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Tenant, Alert, Notification } from '@/types';

interface AppState {
  // Auth state
  user: User | null;
  tenant: Tenant | null;
  token: string | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  
  // UI state
  sidebarOpen: boolean;
  currentView: string;
  theme: 'light' | 'dark' | 'system';
  
  // Notifications
  alerts: Alert[];
  notifications: Notification[];
  unreadCount: number;
  
  // Actions
  setUser: (user: User | null) => void;
  setTenant: (tenant: Tenant | null) => void;
  setToken: (token: string | null) => void;
  login: (user: User, tenant: Tenant, token: string) => void;
  logout: () => void;
  setHasHydrated: (state: boolean) => void;
  refreshUser: () => Promise<boolean>;
  
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCurrentView: (view: string) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  
  addAlert: (alert: Alert) => void;
  removeAlert: (id: string) => void;
  clearAlerts: () => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  setUnreadCount: (count: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      tenant: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false, // Will be set to true after rehydration
      
      sidebarOpen: true,
      currentView: 'dashboard',
      theme: 'system',
      
      alerts: [],
      notifications: [],
      unreadCount: 0,
      
      // Auth actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setTenant: (tenant) => set({ tenant }),
      setToken: (token) => set({ token }),
      
      login: (user, tenant, token) => set({
        user,
        tenant,
        token,
        isAuthenticated: true,
      }),
      
      logout: () => set({
        user: null,
        tenant: null,
        token: null,
        isAuthenticated: false,
        _hasHydrated: true,
        alerts: [],
        notifications: [],
        unreadCount: 0,
      }),
      
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      
      refreshUser: async () => {
        try {
          const response = await fetch('/api/auth/me', {
            credentials: 'include',
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.user) {
              const userWithRoles = {
                ...data.data.user,
                roles: data.data.user.roles,
              };
              set({
                user: userWithRoles,
                tenant: data.data.user.tenant,
                isAuthenticated: true,
              });
              return true;
            }
          }
          // If refresh fails, clear auth state
          set({
            user: null,
            tenant: null,
            token: null,
            isAuthenticated: false,
          });
          return false;
        } catch {
          return false;
        }
      },
      
      // UI actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCurrentView: (view) => set({ currentView: view }),
      setTheme: (theme) => set({ theme }),
      
      // Alert actions
      addAlert: (alert) => set((state) => ({
        alerts: [alert, ...state.alerts].slice(0, 100),
      })),
      removeAlert: (id) => set((state) => ({
        alerts: state.alerts.filter((a) => a.id !== id),
      })),
      clearAlerts: () => set({ alerts: [] }),
      markAlertRead: (id) => set((state) => ({
        alerts: state.alerts.map((a) =>
          a.id === id ? { ...a, isRead: true } : a
        ),
      })),
      markAllAlertsRead: () => set((state) => ({
        alerts: state.alerts.map((a) => ({ ...a, isRead: true })),
      })),
      
      // Notification actions
      addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications].slice(0, 100),
        unreadCount: state.unreadCount + (notification.isRead ? 0 : 1),
      })),
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      })),
      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
      setUnreadCount: (count) => set({ unreadCount: count }),
    }),
    {
      name: 'tms-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

// Shipment store for managing shipment state
interface ShipmentState {
  selectedShipment: string | null;
  filters: {
    status: string[];
    priority: string[];
    dateRange: { from: Date | null; to: Date | null };
    search: string;
  };
  viewMode: 'table' | 'cards' | 'map';
  
  setSelectedShipment: (id: string | null) => void;
  setFilters: (filters: Partial<ShipmentState['filters']>) => void;
  resetFilters: () => void;
  setViewMode: (mode: 'table' | 'cards' | 'map') => void;
}

export const useShipmentStore = create<ShipmentState>((set) => ({
  selectedShipment: null,
  filters: {
    status: [],
    priority: [],
    dateRange: { from: null, to: null },
    search: '',
  },
  viewMode: 'table',
  
  setSelectedShipment: (id) => set({ selectedShipment: id }),
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  resetFilters: () => set({
    filters: {
      status: [],
      priority: [],
      dateRange: { from: null, to: null },
      search: '',
    },
  }),
  setViewMode: (mode) => set({ viewMode: mode }),
}));

// Trip store for managing trip/tracking state
interface TripState {
  selectedTrip: string | null;
  trackingData: Map<string, { lat: number; lng: number; timestamp: Date }>;
  filters: {
    status: string[];
    vendor: string;
    driver: string;
    vehicle: string;
  };
  
  setSelectedTrip: (id: string | null) => void;
  updateTracking: (tripId: string, data: { lat: number; lng: number; timestamp: Date }) => void;
  setFilters: (filters: Partial<TripState['filters']>) => void;
}

export const useTripStore = create<TripState>((set) => ({
  selectedTrip: null,
  trackingData: new Map(),
  filters: {
    status: [],
    vendor: '',
    driver: '',
    vehicle: '',
  },
  
  setSelectedTrip: (id) => set({ selectedTrip: id }),
  updateTracking: (tripId, data) => set((state) => {
    const newMap = new Map(state.trackingData);
    newMap.set(tripId, data);
    return { trackingData: newMap };
  }),
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
}));

// Marketplace store
interface MarketplaceState {
  selectedLoadOffer: string | null;
  filters: {
    origin: string;
    destination: string;
    vehicleType: string;
    minRate: number | null;
    maxRate: number | null;
    weightRange: [number, number] | null;
  };
  sortBy: 'pickupDate' | 'rate' | 'distance' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  
  setSelectedLoadOffer: (id: string | null) => void;
  setFilters: (filters: Partial<MarketplaceState['filters']>) => void;
  setSort: (by: MarketplaceState['sortBy'], order: MarketplaceState['sortOrder']) => void;
}

export const useMarketplaceStore = create<MarketplaceState>((set) => ({
  selectedLoadOffer: null,
  filters: {
    origin: '',
    destination: '',
    vehicleType: '',
    minRate: null,
    maxRate: null,
    weightRange: null,
  },
  sortBy: 'createdAt',
  sortOrder: 'desc',
  
  setSelectedLoadOffer: (id) => set({ selectedLoadOffer: id }),
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  setSort: (by, order) => set({ sortBy: by, sortOrder: order }),
}));
