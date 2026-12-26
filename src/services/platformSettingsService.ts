import { supabase } from '@/lib/supabase';

export interface PlatformSettings {
  commission_rate_percent: number;
  towing_commission_rate_percent: number;
  diagnosis_fee_minor: number;
  auto_approve_refund_below_minor: number;
  currency: string;
}

export async function getPlatformSettings(): Promise<Partial<PlatformSettings>> {
  const { data, error } = await supabase.functions.invoke('platform-settings', { method: 'GET' });
  if (error) throw error;
  return (data?.data ?? {}) as Partial<PlatformSettings>;
}

export async function updatePlatformSettings(settings: Partial<PlatformSettings>): Promise<Partial<PlatformSettings>> {
  const { data, error } = await supabase.functions.invoke('platform-settings', {
    method: 'PUT',
    body: { settings },
  });
  if (error) throw error;
  return (data?.data ?? settings) as Partial<PlatformSettings>;
}