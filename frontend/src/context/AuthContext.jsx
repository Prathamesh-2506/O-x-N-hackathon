import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize and check current session
  const verifySession = async () => {
    try {
      setLoading(true);
      const res = await authService.me();
      if (res.success && res.data) {
        setUser(res.data.user);
        setEmployee(res.data.employee);
      }
    } catch (err) {
      setUser(null);
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifySession();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await authService.login(email, password);
      if (res.success && res.data) {
        setUser(res.data.user);
        setEmployee(res.data.employee);
        return res.data;
      }
    } catch (err) {
      setError(err.message || 'Login failed.');
      throw err;
    }
  };

  const register = async (data) => {
    setError(null);
    try {
      return await authService.register(data);
    } catch (err) {
      setError(err.message || 'Registration failed.');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setEmployee(null);
    }
  };

  const refreshUser = async () => {
    try {
      const res = await authService.me();
      if (res.success && res.data) {
        setUser(res.data.user);
        setEmployee(res.data.employee);
      }
    } catch (err) {
      console.error('Failed to refresh user session:', err);
    }
  };

  const value = {
    user,
    employee,
    loading,
    error,
    login,
    register,
    logout,
    refreshUser,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
