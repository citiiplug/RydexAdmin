import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ShieldCheck } from 'lucide-react';
import ProviderSignupField from '@/components/forms/ProviderSignupField';
import { providerVerificationSchema, type ProviderVerificationValues } from '@/lib/providerRegistrationValidation';

interface ProviderVerificationFormProps { email: string; onSubmit: (values: ProviderVerificationValues) => void; onResend: () => void; onBack: () => void; isPending: boolean; isResending: boolean; resendSeconds: number }
export default function ProviderVerificationForm({ email, onSubmit, onResend, onBack, isPending, isResending, resendSeconds }: ProviderVerificationFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<ProviderVerificationValues>({ resolver: zodResolver(providerVerificationSchema), defaultValues: { code: '', password: '', confirm_password: '' } });
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-muted/40 p-4">
        <Mail className="mb-2 h-5 w-5 text-foreground" />
        <p className="text-base leading-relaxed text-muted-foreground">Enter the verification code sent to <strong className="break-all font-semibold text-foreground">{email}</strong>, then choose your app password. Check your spam folder if needed.</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset disabled={isPending || isResending} className="space-y-4 disabled:opacity-60">
          <legend className="sr-only">Verify your email and secure your account</legend>
          <ProviderSignupField label="Email verification code" registration={register('code')} error={errors.code?.message} inputMode="numeric" autoComplete="one-time-code" maxLength={10} placeholder="Enter the code from your email" required />
          <ProviderSignupField label="Create password" registration={register('password')} error={errors.password?.message} type="password" autoComplete="new-password" maxLength={72} required />
          <p className="text-sm leading-relaxed text-muted-foreground">Use 8 or more characters with uppercase, lowercase, a number and a symbol.</p>
          <ProviderSignupField label="Confirm password" registration={register('confirm_password')} error={errors.confirm_password?.message} type="password" autoComplete="new-password" maxLength={72} required />
          <button type="submit" disabled={isPending || isResending} className="signup-primary w-full"><ShieldCheck className="h-5 w-5" />{isPending ? 'Verifying and creating account…' : 'Verify & create account'}</button>
        </fieldset>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onResend} disabled={isPending || isResending || resendSeconds > 0} className="signup-link">{isResending ? 'Sending…' : resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend verification code'}</button>
        <button type="button" onClick={onBack} disabled={isPending || isResending} className="signup-link">Use another email</button>
      </div>
    </div>
  );
}
