import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Έλεγχος αν υπάρχει αποθηκευμένο token κατά την εκκίνηση
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const hasToken = await authService.hasToken();
      if (hasToken) {
        const { data } = await authService.getMe();
        setUser(data);
      }
    } catch {
      await authService.clearTokens();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await authService.login({ email, password });
    await authService.saveTokens(data.token, data.refreshToken);
    setUser(data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await authService.register({ name, email, password });
    await authService.saveTokens(data.token, null);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await authService.clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
