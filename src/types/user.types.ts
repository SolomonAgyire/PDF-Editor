export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  createdAt: Date;
  lastLoginAt?: Date;
  subscriptionTier: 'free' | 'pro' | 'enterprise';
  storageUsed: number;
  storageLimit: number;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  firstName?: string;
  lastName?: string;
  confirmPassword: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  defaultZoom: number;
  autoSave: boolean;
  showGridLines: boolean;
  language: string;
}
