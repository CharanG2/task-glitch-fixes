import { createContext, useContext, useMemo, useState, ReactNode, useCallback } from 'react';

interface UserPreferences {
  showOnboarding: boolean;
  defaultView: 'table' | 'cards' | 'kanban';
  notifications: {
    email: boolean;
    push: boolean;
    desktop: boolean;
  };
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timeFormat: '12h' | '24h';
}

interface UserQuota {
  monthlyRevenueGoal: number;
  dailyTaskLimit: number;
  teamSize: number;
  storageLimit: number; // in MB
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'user';
  avatarUrl?: string;
  timezone: string;
  joinDate: string;
  lastActive: string;
  quota: UserQuota;
  preferences: UserPreferences;
  isActive: boolean;
}

interface UserContextValue {
  user: User;
  // User preferences methods
  setShowOnboarding: (show: boolean) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  updateQuota: (quota: Partial<UserQuota>) => void;
  updateProfile: (profile: Partial<Pick<User, 'name' | 'email' | 'avatarUrl' | 'timezone'>>) => void;
  // Utility methods
  resetPreferences: () => void;
  hasReachedDailyLimit: (currentTaskCount: number) => boolean;
  getQuotaProgress: (currentRevenue: number) => { percentage: number; remaining: number; status: 'under' | 'met' | 'exceeded' };
  // State checkers
  isAdmin: boolean;
  isManager: boolean;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

// Default user preferences
const DEFAULT_PREFERENCES: UserPreferences = {
  showOnboarding: true,
  defaultView: 'table',
  notifications: {
    email: true,
    push: false,
    desktop: true,
  },
  theme: 'light',
  language: 'en',
  timeFormat: '12h',
};

// Default user quota
const DEFAULT_QUOTA: UserQuota = {
  monthlyRevenueGoal: 50000,
  dailyTaskLimit: 50,
  teamSize: 1,
  storageLimit: 1000, // 1GB
};

const DEFAULT_USER: User = {
  id: 'u-001',
  name: 'Avery Johnson',
  email: 'avery.johnson@company.com',
  role: 'manager',
  avatarUrl: undefined,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  joinDate: new Date().toISOString(),
  lastActive: new Date().toISOString(),
  quota: DEFAULT_QUOTA,
  preferences: DEFAULT_PREFERENCES,
  isActive: true,
};

interface UserProviderProps {
  children: ReactNode;
  initialUser?: Partial<User>;
}

export function UserProvider({ children, initialUser }: UserProviderProps) {
  const [user, setUser] = useState<User>({
    ...DEFAULT_USER,
    ...initialUser,
  });

  // Update user preferences
  const updatePreferences = useCallback((newPreferences: Partial<UserPreferences>) => {
    setUser(prev => ({
      ...prev,
      preferences: { ...prev.preferences, ...newPreferences },
    }));
  }, []);

  // Update user quota
  const updateQuota = useCallback((newQuota: Partial<UserQuota>) => {
    setUser(prev => ({
      ...prev,
      quota: { ...prev.quota, ...newQuota },
    }));
  }, []);

  // Update user profile
  const updateProfile = useCallback((profile: Partial<Pick<User, 'name' | 'email' | 'avatarUrl' | 'timezone'>>) => {
    setUser(prev => ({
      ...prev,
      ...profile,
      lastActive: new Date().toISOString(),
    }));
  }, []);

  // Reset preferences to default
  const resetPreferences = useCallback(() => {
    setUser(prev => ({
      ...prev,
      preferences: DEFAULT_PREFERENCES,
    }));
  }, []);

  // Check if user has reached daily task limit
  const hasReachedDailyLimit = useCallback((currentTaskCount: number): boolean => {
    return currentTaskCount >= user.quota.dailyTaskLimit;
  }, [user.quota.dailyTaskLimit]);

  // Calculate quota progress
  const getQuotaProgress = useCallback((currentRevenue: number) => {
    const percentage = (currentRevenue / user.quota.monthlyRevenueGoal) * 100;
    const remaining = Math.max(0, user.quota.monthlyRevenueGoal - currentRevenue);
    const status: 'under' | 'met' | 'exceeded' = 
      currentRevenue < user.quota.monthlyRevenueGoal ? 'under' :
      currentRevenue === user.quota.monthlyRevenueGoal ? 'met' : 'exceeded';
    
    return { percentage, remaining, status };
  }, [user.quota.monthlyRevenueGoal]);

  // Role-based helpers
  const isAdmin = user.role === 'admin';
  const isManager = user.role === 'manager' || isAdmin;

  const value = useMemo<UserContextValue>(() => ({
    user,
    // Preference methods
    setShowOnboarding: (show: boolean) => updatePreferences({ showOnboarding: show }),
    updatePreferences,
    updateQuota,
    updateProfile,
    // Utility methods
    resetPreferences,
    hasReachedDailyLimit,
    getQuotaProgress,
    // State checkers
    isAdmin,
    isManager,
  }), [
    user,
    updatePreferences,
    updateQuota,
    updateProfile,
    resetPreferences,
    hasReachedDailyLimit,
    getQuotaProgress,
    isAdmin,
    isManager,
  ]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}

// Specialized hooks for common user operations
export function useUserPreferences() {
  const { user, updatePreferences, resetPreferences } = useUser();
  return { preferences: user.preferences, updatePreferences, resetPreferences };
}

export function useUserQuota() {
  const { user, updateQuota, hasReachedDailyLimit, getQuotaProgress } = useUser();
  return { 
    quota: user.quota, 
    updateQuota, 
    hasReachedDailyLimit, 
    getQuotaProgress 
  };
}

export function useUserProfile() {
  const { user, updateProfile, isAdmin, isManager } = useUser();
  return { 
    profile: user, 
    updateProfile, 
    isAdmin, 
    isManager 
  };
}