import { useState, useEffect } from 'react';
import type { AdminUser } from '@/types';
import { MOCK_ADMIN } from '@/data/mockData';

const AUTH_KEY = 'rydex_admin_session';

export function useAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed);
      } catch {
        localStorage.removeItem(AUTH_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock auth - accept specific credentials
    if (email === 'admin@rydex.ng' && password === 'Admin@2026') {
      const session = { ...MOCK_ADMIN, loginTime: new Date().toISOString() };
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      setUser(MOCK_ADMIN);
      return true;
    }
    // Also accept demo
    if (email === 'demo@rydex.ng' && password === 'demo123') {
      const session = { ...MOCK_ADMIN, loginTime: new Date().toISOString() };
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      setUser(MOCK_ADMIN);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  const hasPermission = (action: string): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    
    const permissions: Record<string, string[]> = {
      operations_admin: ['view_requests', 'manage_requests', 'view_providers', 'view_customers'],
      verification_admin: ['view_providers', 'verify_providers', 'view_customers', 'verify_customers'],
      finance_admin: ['view_payments', 'manage_payments', 'view_refunds', 'manage_refunds', 'view_disputes'],
      support_admin: ['view_customers', 'manage_customers', 'view_disputes', 'manage_disputes', 'view_tickets'],
      content_admin: ['manage_content', 'manage_notifications', 'manage_promotions'],
      analytics_admin: ['view_analytics', 'export_data'],
    };

    return permissions[user.role]?.includes(action) ?? false;
  };

  return { user, isLoading, login, logout, hasPermission };
}
