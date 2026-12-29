import { CheckCircle, MapPin, ArrowRight } from 'lucide-react';
import type { ProviderSignupComplete } from '@/services/websiteProviderService';

interface ProviderSignupSuccessProps { account: ProviderSignupComplete }
export default function ProviderSignupSuccess({ account }: ProviderSignupSuccessProps) {
  return (
    <div className="space-y-6 py-4" role="status">
      <CheckCircle className="h-12 w-12 text-foreground" />
      <div><h3 className="text-2xl font-bold">Your provider account is ready</h3><p className="mt-2 break-all text-base text-muted-foreground">Email verified: {account.email}</p></div>
      <div className="rounded-xl border border-border bg-muted/40 p-4">
        <h4 className="break-words text-lg font-semibold">{account.business_name}</h4>
        <p className="mt-2 flex items-center gap-2 text-base"><MapPin className="h-4 w-4 shrink-0" />{account.local_government_area} LGA</p>
        <p className="mt-4 text-base font-semibold">Provider approval: pending</p>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">Sign in on the CARIM app with your email and new password to complete your provider profile and submit verification documents. Customer jobs require provider approval.</p>
      </div>
      <a href="#download" className="signup-primary w-full">Get the CARIM app<ArrowRight className="h-4 w-4" /></a>
    </div>
  );
}
