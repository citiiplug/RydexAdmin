import { supabase } from '@/lib/supabase';

export interface AdminNotification {
  id: string;
  title: string;
  body: string;
  type?: string;
  is_read?: boolean;
  read_at?: string | null;
  created_at: string;
  request_id?: string | null;
}

export type NotificationAudience = 'user' | 'all_customers' | 'all_providers';
export type NotificationCategory = 'service' | 'chat' | 'marketing';

export interface SendNotificationRequest {
  audience: NotificationAudience;
  user_ids?: string[];
  category: NotificationCategory;
  title: string;
  body: string;
  request_id?: string;
  push: boolean;
}

export interface SendNotificationResult {
  broadcast_id?: string;
  recipients: number;
  skipped_opt_out?: number;
  push_sent?: number;
}

export async function getAdminNotifications(): Promise<AdminNotification[]> {
  const { data, error } = await supabase.functions.invoke('notifications?limit=8&unread_only=false', { method: 'GET' });
  if (error) throw error;
  const response = data as {
    data?: AdminNotification[] | { notifications?: AdminNotification[] };
    notifications?: AdminNotification[];
  };
  if (Array.isArray(response.notifications)) return response.notifications;
  if (Array.isArray(response.data)) return response.data;
  return response.data?.notifications ?? [];
}

export async function markAllNotificationsRead(): Promise<void> {
  const { error } = await supabase.functions.invoke('notifications/read', {
    method: 'PATCH',
    body: { all: true },
  });
  if (error) throw error;
}

export async function sendAdminNotification(request: SendNotificationRequest): Promise<SendNotificationResult> {
  const { data, error } = await supabase.functions.invoke('send-notification', { body: request });
  if (error) throw error;
  return data?.data as SendNotificationResult;
}