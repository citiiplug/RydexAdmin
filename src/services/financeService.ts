import { supabase } from '@/lib/supabase';

export type PayoutStatus = 'pending' | 'approved' | 'processing' | 'paid' | 'failed' | 'rejected';
export type RefundStatus = 'requested' | 'approved' | 'rejected' | 'processing' | 'processed' | 'failed';

export interface PayoutRecord {
  id: string;
  user_id: string;
  amount_minor: number;
  status: PayoutStatus;
  created_at: string;
  gateway_reference?: string | null;
  failure_reason?: string | null;
  payout_accounts?: {
    account_name?: string | null;
    account_number?: string | null;
    bank_code?: string | null;
    is_verified?: boolean;
  } | null;
}

export interface RefundRecord {
  id: string;
  payment_id: string;
  request_id?: string | null;
  requested_by?: string | null;
  amount_minor: number;
  reason?: string | null;
  status: RefundStatus;
  created_at: string;
  payments?: {
    amount_minor?: number;
    gateway_reference?: string | null;
    customer_id?: string | null;
  } | null;
}

async function invoke<T>(name: string, options?: { method?: string; body?: unknown }): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, options);
  if (error) throw error;
  return data as T;
}

export async function getPayouts(): Promise<PayoutRecord[]> {
  const response = await invoke<{ data?: PayoutRecord[] }>('process-payout?limit=100', { method: 'GET' });
  return response.data ?? [];
}

export async function decidePayout(payload: {
  payout_id: string;
  decision: 'approve' | 'reject' | 'mark_paid' | 'mark_failed';
  reason?: string;
  gateway_reference?: string;
}) {
  return invoke<{ data: { id: string; status: PayoutStatus; manual?: boolean } }>('process-payout', { body: payload });
}

export async function getRefunds(): Promise<RefundRecord[]> {
  const response = await invoke<{ data?: RefundRecord[] }>('process-refund?limit=100', { method: 'GET' });
  return response.data ?? [];
}

export async function decideRefund(payload: {
  refund_id: string;
  decision: 'approve' | 'reject';
  notes?: string;
}) {
  return invoke<{ data: { id: string; status: RefundStatus } }>('process-refund', { body: payload });
}