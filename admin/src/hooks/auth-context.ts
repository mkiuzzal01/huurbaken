import { createContext } from 'react';
import { AdminUser } from '@/types/admin';

export interface AuthContextValue {
  admin: AdminUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  sessionNotice: string;
  clearSessionNotice: () => void;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  setAdminUser: (user: AdminUser) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
