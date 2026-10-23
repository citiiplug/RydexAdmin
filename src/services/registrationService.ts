import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export interface CustomerRegistrationRequest {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  username?: string;
  avatar_url?: string;
}

export interface ProviderRegistrationRequest extends CustomerRegistrationRequest {
  business_name?: string;
  business_phone?: string;
  specialty?: string[];
  service_areas?: string[];
  experience_years?: number;
  bio?: string;
}

interface RegistrationResponse {
  message?: string;
  data?: { message?: string };
}

async function getBackendErrorMessage(error: Error): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const text = await error.context?.text();
      if (text) {
        const body = JSON.parse(text);
        return body?.error || body?.message || text;
      }
    } catch {
      // Keep the SDK message when the response is not JSON.
    }
  }

  return error.message || 'Registration failed. Please try again.';
}

async function registerAccount(
  endpoint: 'register-customer' | 'register-provider',
  body: CustomerRegistrationRequest | ProviderRegistrationRequest
): Promise<{ message: string }> {
  const { data, error } = await supabase.functions.invoke<RegistrationResponse>(endpoint, { body });

  if (error) {
    throw new Error(await getBackendErrorMessage(error));
  }

  return {
    message: data?.message || data?.data?.message || 'Registration successful. Email verification has been sent.',
  };
}

export function registerCustomer(body: CustomerRegistrationRequest) {
  return registerAccount('register-customer', body);
}

export function registerProvider(body: ProviderRegistrationRequest) {
  return registerAccount('register-provider', body);
}