import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { configureApiAuth } from '@/services/api-client';
import {
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
} from '@/services/auth.service';
import { AdminUser } from '@/types/admin';

interface AuthContextValue {
  admin: AdminUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  sessionNotice: string;
  clearSessionNotice: () => void;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  setAdminUser: (user: AdminUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');
  const accessTokenRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  const clearSessionState = useCallback(
    (notice?: string) => {
      accessTokenRef.current = null;
      setAdmin(null);
      queryClient.clear();
      if (notice) {
        setSessionNotice(notice);
      }
    },
    [queryClient],
  );

  const refreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const session = await refreshAdminSession();
      accessTokenRef.current = session.accessToken;
      setAdmin(session.admin);
      return session.accessToken;
    } catch {
      accessTokenRef.current = null;
      setAdmin(null);
      return null;
    }
  }, []);

  useEffect(() => {
    configureApiAuth({
      getToken: () => accessTokenRef.current,
      refreshSession,
      onSessionExpired: () =>
        clearSessionState('Your session has expired. Please sign in again.'),
    });
  }, [refreshSession, clearSessionState]);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const session = await refreshAdminSession();
        if (active) {
          accessTokenRef.current = session.accessToken;
          setAdmin(session.admin);
        }
      } catch {
        if (active) {
          accessTokenRef.current = null;
          setAdmin(null);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      setSessionNotice('');
      const session = await loginAdmin(credentials);
      accessTokenRef.current = session.accessToken;
      setAdmin(session.admin);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      clearSessionState();
    }
  }, [clearSessionState]);

  const setAdminUser = useCallback((user: AdminUser) => {
    setAdmin(user);
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        isInitializing,
        sessionNotice,
        clearSessionNotice,
        login,
        logout,
        setAdminUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
