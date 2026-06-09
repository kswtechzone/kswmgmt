'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { checkAuth, setLoading, login, logout } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      checkAuth();
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get('/api/auth/profile');
        const userData = response.data?.data ?? response.data?.user ?? response.data;
        login(userData, token);
      } catch {
        logout();
      }
    };
    initAuth();
  }, [checkAuth, setLoading, login, logout]);

  return <>{children}</>;
}
