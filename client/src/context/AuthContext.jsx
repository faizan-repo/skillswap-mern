import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './useAuth';
import {
  authApi,
  clearStoredTokens,
  getStoredRefreshToken,
  getStoredToken,
  setStoredTokens,
} from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authApi.getMe();
      setUser(data.user || null);
    } catch {
      if (getStoredToken() || getStoredRefreshToken()) {
        clearStoredTokens();
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initAuth = async () => {
      try {
        const data = await authApi.getMe();
        if (!cancelled) {
          setUser(data.user || null);
        }
      } catch {
        if (!cancelled) {
          if (getStoredToken() || getStoredRefreshToken()) {
            clearStoredTokens();
          }
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  const register = async (formData) => {
    const data = await authApi.register(formData);
    setStoredTokens(data);
    setUser(data.user);
    return data;
  };

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setStoredTokens(data);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await authApi.logout(getStoredRefreshToken());
    } catch {
      // Clear local state even if network request fails
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    register,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
