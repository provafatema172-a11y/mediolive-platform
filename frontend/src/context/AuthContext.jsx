import { createContext, useContext, useEffect, useState } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await API.get('/auth/me');
      setUser(res.data?.user || res.data || null);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (credentials) => {
    const res = await API.post('/auth/login', credentials);
    const token = res.data?.token;
    if (token) {
      localStorage.setItem('token', token);
    }
    const loggedInUser = res.data?.user || null;
    if (loggedInUser) {
      setUser(loggedInUser);
    } else {
      await loadUser();
    }
    return res.data;
  };

  const register = async (payload) => {
    const res = await API.post('/auth/register', payload);
    const token = res.data?.token;
    if (token) {
      localStorage.setItem('token', token);
    }
    const registeredUser = res.data?.user || null;
    if (registeredUser) {
      setUser(registeredUser);
    } else {
      await loadUser();
    }
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}