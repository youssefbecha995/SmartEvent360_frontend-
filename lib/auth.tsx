'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AdminUser {
  name: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: AdminUser | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const ADMIN_EMAIL = 'anis.benhassena@smartevent360.com';
const ADMIN_PASSWORD = 'admin123';
const ADMIN_NAME = 'Anis Ben Hassena';
const ADMIN_ROLE = 'Administrateur';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('se360-auth') : null;
    if (stored === 'true') {
      setUser({ name: ADMIN_NAME, email: ADMIN_EMAIL, role: ADMIN_ROLE });
    }
  }, []);

  const login = (email: string, password: string) => {
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      setUser({ name: ADMIN_NAME, email: ADMIN_EMAIL, role: ADMIN_ROLE });
      if (typeof window !== 'undefined') localStorage.setItem('se360-auth', 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') localStorage.removeItem('se360-auth');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
