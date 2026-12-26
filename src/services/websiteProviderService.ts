import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { PROVIDER_TERMS_VERSION, type ProviderRegistrationValues, type ProviderVerificationValues } from '@/lib/providerRegistrationValidation';

export interface ProviderSignupTicket { ticket: string; email: string; resend_at: number; delivery_warning?: string }
export interface ProviderSignupComplete { email: string; local_government_area: string; business_name: string }
interface SignupResponse<T> { data: T; error?: string }

async function invokeSignup<T>(body: object): Promise<T> {
  console.log('Provider signup request', 'action' in body ? body.action : 'unknown');
  const { data, error } = await supabase.functions.invoke<SignupResponse<T>>('website-provider-signup', { body });
  if (error) {
    let message = 'Unable to complete registration. Please try again.';
    if (error instanceof FunctionsHttpError) {
      const text = await error.context.text();
      try { const parsed: { error?: string } = JSON.parse(text); message = parsed.error || message; }
      catch { message = `Registration service returned status ${error.context.status}. Please try again.`; }
    } else message = error.message;
    throw new Error(message);
  }
  if (!data?.data || data.error) throw new Error(data?.error || 'The registration service returned an incomplete response.');
  return data.data;
}
export const startProviderSignup = (values: ProviderRegistrationValues) => invokeSignup<ProviderSignupTicket>({ action: 'start', ...values, terms_version: PROVIDER_TERMS_VERSION });
export const resendProviderSignup = (ticket: string) => invokeSignup<ProviderSignupTicket>({ action: 'resend', ticket });
export const verifyProviderSignup = (ticket: string, values: ProviderVerificationValues) => invokeSignup<ProviderSignupComplete>({ action: 'verify', ticket, code: values.code, password: values.password });
