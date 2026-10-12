import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'rydex_admin_auth',
  },
});

export type AdminRole =
  | 'super_admin'
  | 'operations_admin'
  | 'verification_admin'
  | 'finance_admin'
  | 'support_admin'
  | 'content_admin'
  | 'analytics_admin';

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  last_login: string | null;
  created_at: string;
  updated_at: string;
}
