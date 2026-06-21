import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, getToken, setToken, removeToken, getUser, setUser, removeUser } from '@/lib/api';

export type UserRole = 'tenant' | 'owner' | 'admin' | null;

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar: string;
}

const normalizeRole = (role?: string | null) => {
  const normalized = (role || '').toLowerCase();
  return normalized === 'student' ? 'tenant' : normalized;
};

interface AuthContextType {
  user: AuthUser | null;
  userRole: UserRole;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: { email: string; password: string; name: string; phone: string; role: string }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage
    const token = getToken();
    const storedUser = getUser();
    if (token && storedUser) {
      setUserState({ ...storedUser, role: normalizeRole(storedUser.role) });
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    const { user: authUser, token } = await authAPI.login(email, password);
    setToken(token);
    setUser(authUser);
    setUserState(authUser);
  };

  const signUp = async (data: { email: string; password: string; name: string; phone: string; role: string }) => {
    const { user: authUser, token } = await authAPI.register(data);
    setToken(token);
    setUser(authUser);
    setUserState(authUser);
  };

  const signOut = async () => {
    await authAPI.logout();
    removeToken();
    removeUser();
    setUserState(null);
  };

  const userRole: UserRole = normalizeRole(user?.role) as UserRole || null;

  return (
    <AuthContext.Provider value={{
      user,
      userRole,
      loading,
      isAuthenticated: !!user,
      signIn,
      signUp,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
