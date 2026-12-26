import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, AlertCircle } from 'lucide-react';
import ProviderSignupField from '@/components/forms/ProviderSignupField';
import ProviderTermsDialog from '@/components/features/ProviderTermsDialog';
import { providerRegistrationSchema, type ProviderRegistrationValues } from '@/lib/providerRegistrationValidation';

interface ProviderRegistrationFormProps { onSubmit: (values: ProviderRegistrationValues) => void; isPending: boolean }
const FIELDS = [
  { name: 'full_name', label: 'Full name', placeholder: 'Your first and last name', autoComplete: 'name' },
  { name: 'business_name', label: 'Company / business name', placeholder: 'Your business name', autoComplete: 'organization' },
  { name: 'phone', label: 'Phone number', placeholder: '+234 801 234 5678', autoComplete: 'tel', type: 'tel' },
  { name: 'local_government_area', label: 'Local government area', placeholder: 'e.g. Ikeja', autoComplete: 'address-level2' },
  { name: 'email', label: 'Email address', placeholder: 'you@company.com', autoComplete: 'email', type: 'email' },
] as const;
export default function ProviderRegistrationForm({ onSubmit, isPending }: ProviderRegistrationFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<ProviderRegistrationValues>({ resolver: zodResolver(providerRegistrationSchema), defaultValues: { full_name: '', business_name: '', phone: '', local_government_area: '', email: '', terms_accepted: false } });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset disabled={isPending} className="space-y-6 disabled:opacity-60">
        <legend className="sr-only">Your provider registration details</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => <div key={field.name} className={field.name === 'email' ? 'sm:col-span-2' : ''}><ProviderSignupField {...field} registration={register(field.name)} error={errors[field.name]?.message} required maxLength={field.name === 'email' ? 254 : field.name === 'business_name' ? 160 : field.name === 'phone' ? 20 : 120} /></div>)}
        </div>
        <div className="space-y-2">
          <div className="flex min-h-11 items-start gap-3">
            <input {...register('terms_accepted')} type="checkbox" id="website-provider-terms" className="signup-checkbox mt-1" aria-invalid={Boolean(errors.terms_accepted)} aria-describedby={errors.terms_accepted ? 'website-provider-terms-error' : undefined} />
            <label htmlFor="website-provider-terms" className="min-h-11 cursor-pointer text-base leading-relaxed">I have read and agree to the provider registration terms and conditions.</label>
          </div>
          <ProviderTermsDialog />
          {errors.terms_accepted && <p id="website-provider-terms-error" role="alert" className="signup-error flex items-center gap-2 text-sm"><AlertCircle className="h-4 w-4 shrink-0" />{errors.terms_accepted.message}</p>}
        </div>
        <button type="submit" disabled={isPending} className="signup-primary w-full">{isPending ? 'Sending verification code…' : 'Send verification code'}<ArrowRight className="h-4 w-4" /></button>
        <p className="text-sm leading-relaxed text-muted-foreground">Next, verify your email and set your app password. Email verification is separate from provider approval.</p>
      </fieldset>
    </form>
  );
}
