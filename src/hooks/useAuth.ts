import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { AdminUserRecord, AdminRole } from '@/lib/supabase';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  avatar?: string;
}

interface AuthState {
  user: AdminUser | null;
  isLoading: boolean;
}

let cachedAuthState: AuthState = { user: null, isLoading: true };
let authInitialized = false;
const listeners = new Set<(next: AuthState) => void>();

function setSharedAuthState(next: AuthState) {
  cachedAuthState = next;
  listeners.forEach((listener) => listener(next));
}

async function fetchAdminRecord(userId: string): Promise<AdminUserRecord | null> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .eq('id', userId)
    .eq('is_active', true)
    .single();
  if (error || !data) return null;
  return data as AdminUserRecord;
}

async function recordLoginActivity(adminId: string, adminName: string, adminRole: string) {
  let ip = '';
  try {
    const res = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(3000) });
    const json = await res.json();
    ip = json.ip ?? '';
  } catch {
    ip = 'unknown';
  }

  await supabase.from('audit_logs').insert({
    admin_id: adminId,
    admin_name: adminName,
    admin_role: adminRole,
    action: 'ADMIN_LOGIN',
    entity: 'admin_users',
    entity_id: adminId,
    details: 'Successful sign-in to CARIM Admin Portal',
    ip_address: ip,
    outcome: 'success',
  });
}

function initAuthStore() {
  if (authInitialized) return;
  authInitialized = true;

  supabase.auth.getSession().then(async ({ data: { session } }) => {
    if (session?.user) {
      const adminRecord = await fetchAdminRecord(session.user.id);
      setSharedAuthState({
        user: adminRecord
          ? {
              id: adminRecord.id,
              name: adminRecord.name,
              email: adminRecord.email,
              role: adminRecord.role,
              is_active: adminRecord.is_active,
              avatar: session.user.user_metadata?.avatar_url,
            }
          : null,
        isLoading: false,
      });
    } else {
      setSharedAuthState({ user: null, isLoading: false });
    }
  });

  supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' && session?.user) {
      const adminRecord = await fetchAdminRecord(session.user.id);
      setSharedAuthState({
        user: adminRecord
          ? {
              id: adminRecord.id,
              name: adminRecord.name,
              email: adminRecord.email,
              role: adminRecord.role,
              is_active: adminRecord.is_active,
              avatar: session.user.user_metadata?.avatar_url,
            }
          : null,
        isLoading: false,
      });
    } else if (event === 'SIGNED_OUT') {
      setSharedAuthState({ user: null, isLoading: false });
    } else if (event === 'TOKEN_REFRESHED' && session?.user) {
      const adminRecord = await fetchAdminRecord(session.user.id);
      if (adminRecord) {
        setSharedAuthState({
          user: {
            id: adminRecord.id,
            name: adminRecord.name,
            email: adminRecord.email,
            role: adminRecord.role,
            is_active: adminRecord.is_active,
          },
          isLoading: false,
        });
      }
    }
  });
}

export function useAuth() {
  const [state, setState] = useState<AuthState>(() => cachedAuthState);

  useEffect(() => {
    listeners.add(setState);
    initAuthStore();
    if (cachedAuthState !== state) {
      setState(cachedAuthState);
    }
    return () => {
      listeners.delete(setState);
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: 'Login failed. Please try again.' };

    const adminRecord = await fetchAdminRecord(data.user.id);
    if (!adminRecord) {
      await supabase.auth.signOut();
      return { success: false, error: 'Access denied. This account is not authorised to access the admin portal.' };
    }

    setSharedAuthState({
      user: {
        id: adminRecord.id,
        name: adminRecord.name,
        email: adminRecord.email,
        role: adminRecord.role,
        is_active: adminRecord.is_active,
        avatar: data.user.user_metadata?.avatar_url,
      },
      isLoading: false,
    });

    Promise.all([
      supabase.from('admin_users').update({ last_login: new Date().toISOString() }).eq('id', data.user.id),
      recordLoginActivity(adminRecord.id, adminRecord.name, adminRecord.role),
    ]).catch(console.error);

    return { success: true };
  }, []);

  const logout = useCallback(async () => {
    const currentUser = cachedAuthState.user;
    if (currentUser) {
      void supabase.from('audit_logs').insert({
        admin_id: currentUser.id,
        admin_name: currentUser.name,
        admin_role: currentUser.role,
        action: 'ADMIN_LOGOUT',
        entity: 'admin_users',
        entity_id: currentUser.id,
        details: 'Admin signed out of CARIM Admin Portal',
        outcome: 'success',
      }).then(({ error }) => {
        if (error) console.warn('Could not record admin logout:', error.message);
      }).catch((error: unknown) => {
        console.warn('Could not record admin logout:', error);
      });
    }
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    setSharedAuthState({ user: null, isLoading: false });
    if (error) throw error;
  }, []);

  const hasPermission = useCallback(
    (action: string): boolean => {
      if (!state.user) return false;
      if (state.user.role === 'super_admin') return true;

      const permissions: Record<string, string[]> = {
        operations_admin: ['view_requests', 'manage_requests', 'view_providers', 'view_customers'],
        verification_admin: ['view_providers', 'verify_providers', 'view_customers', 'verify_customers'],
        finance_admin: ['view_payments', 'manage_payments', 'view_refunds', 'manage_refunds', 'view_disputes'],
        support_admin: ['view_customers', 'manage_customers', 'view_disputes', 'manage_disputes', 'view_tickets'],
        content_admin: ['manage_content', 'manage_notifications', 'manage_promotions'],
        analytics_admin: ['view_analytics', 'export_data'],
      };

      return permissions[state.user.role]?.includes(action) ?? false;
    },
    [state.user]
  );

  return { user: state.user, isLoading: state.isLoading, login, logout, hasPermission };
}
