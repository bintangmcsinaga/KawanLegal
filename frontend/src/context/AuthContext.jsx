import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('kl_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setLawyer(data.lawyer || null);
    } catch {
      localStorage.removeItem('kl_access_token');
      localStorage.removeItem('kl_refresh_token');
      setUser(null);
      setLawyer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('kl_access_token', data.accessToken);
    localStorage.setItem('kl_refresh_token', data.refreshToken);
    setUser(data.user);
    setLawyer(data.lawyer || null);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('kl_access_token', data.accessToken);
    localStorage.setItem('kl_refresh_token', data.refreshToken);
    setUser(data.user);
    setLawyer(data.lawyer || null);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('kl_access_token');
    localStorage.removeItem('kl_refresh_token');
    setUser(null);
    setLawyer(null);
  };

  return (
    <AuthContext.Provider value={{ user, lawyer, loading, login, register, logout, refreshUser: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
