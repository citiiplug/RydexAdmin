import { AlertCircle } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

interface ProviderSignupFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name'> {
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
}
export default function ProviderSignupField({ label, registration, error, ...props }: ProviderSignupFieldProps) {
  const id = `website-provider-${registration.name}`;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-base font-medium text-foreground">{label}</label>
      <input {...props} {...registration} id={id} className="signup-input" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p id={`${id}-error`} className="signup-error flex items-start gap-2 text-sm" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span></p>}
    </div>
  );
}
