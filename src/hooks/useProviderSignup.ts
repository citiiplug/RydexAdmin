import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { startProviderSignup, resendProviderSignup, verifyProviderSignup, type ProviderSignupTicket, type ProviderSignupComplete } from '@/services/websiteProviderService';
import type { ProviderVerificationValues } from '@/lib/providerRegistrationValidation';

const STORAGE_KEY = 'rydex_provider_signup_ticket';
function restoreTicket(): ProviderSignupTicket | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const value: Partial<ProviderSignupTicket> = JSON.parse(stored);
    return typeof value.ticket === 'string' && typeof value.email === 'string' && typeof value.resend_at === 'number' ? value as ProviderSignupTicket : null;
  } catch { return null; }
}
export function useProviderSignup() {
  const queryClient = useQueryClient();
  const [ticket, setTicket] = useState<ProviderSignupTicket | null>(restoreTicket);
  const [complete, setComplete] = useState<ProviderSignupComplete | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!ticket) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [ticket]);
  const rememberTicket = (value: ProviderSignupTicket) => {
    setTicket(value); setNow(Date.now());
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch { /* Signup still works when browser storage is unavailable. */ }
    if (value.delivery_warning) toast.error(value.delivery_warning);
    else toast.success('Verification code sent. Please check your email and spam folder.');
  };
  const onError = (error: Error) => toast.error(error.message);
  const start = useMutation({ mutationFn: startProviderSignup, onSuccess: rememberTicket, onError });
  const resend = useMutation({ mutationFn: resendProviderSignup, onSuccess: rememberTicket, onError });
  const verify = useMutation({
    mutationFn: (values: ProviderVerificationValues) => verifyProviderSignup(ticket!.ticket, values),
    onSuccess: (value) => {
      setComplete(value); setTicket(null);
      try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* Storage is optional. */ }
      void queryClient.invalidateQueries({ queryKey: ['recent-provider-registrations'] });
      toast.success('Email verified and provider account created. Provider approval remains pending.');
    }, onError,
  });
  const reset = () => {
    setTicket(null); start.reset(); resend.reset(); verify.reset();
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* Storage is optional. */ }
  };
  return { ticket, complete, start, resend, verify, reset, resendSeconds: Math.max(0, Math.ceil(((ticket?.resend_at || 0) - now) / 1000)), error: complete ? undefined : verify.error?.message || resend.error?.message || start.error?.message || ticket?.delivery_warning };
}
