import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authApi } from '../api/auth';
import { tokenStore } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  const setSession = useCallback((data) => {
    tokenStore.set(data?.tokens);
    setUser(data?.user || null);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await authApi.login(credentials);
      setSession(data.data);
      return data.data.user;
    },
    [setSession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await authApi.register(payload);
      setSession(data.data);
      return data.data.user;
    },
    [setSession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network failures on logout — clear locally regardless.
    }
    tokenStore.clear();
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await authApi.me();
      setUser(data.data);
    } catch {
      // Token invalid — handled by the interceptor redirect.
    }
  }, []);

  // Restore session on first load.
  useEffect(() => {
    const restore = async () => {
      setLoading(true);
      if (tokenStore.access) {
        try {
          const { data } = await authApi.me();
          setUser(data.data);
        } catch {
          tokenStore.clear();
        }
      }
      setLoading(false);
      setInitializing(false);
    };
    restore();
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      initializing,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      setSession,
      refreshProfile,
    }),
    [user, loading, initializing, login, register, logout, setSession, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
