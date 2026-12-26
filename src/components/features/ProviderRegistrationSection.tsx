import { AlertCircle, ShieldCheck } from 'lucide-react';
import ProviderRegistrationForm from '@/components/forms/ProviderRegistrationForm';
import ProviderVerificationForm from '@/components/forms/ProviderVerificationForm';
import ProviderSignupSuccess from '@/components/features/ProviderSignupSuccess';
import ProviderSignupBoundary from '@/components/features/ProviderSignupBoundary';
import { useProviderSignup } from '@/hooks/useProviderSignup';

export default function ProviderRegistrationSection() {
  const { ticket, complete, start, resend, verify, reset, resendSeconds, error } = useProviderSignup();
  const currentStep = complete ? 3 : ticket ? 2 : 1;
  return (
    <ProviderSignupBoundary>
    <section id="provider-register" className="provider-registration scroll-mt-20 border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-24">
          <p className="signup-kicker mb-4 text-sm font-semibold uppercase tracking-widest">Join the provider network</p>
          <h2 className="text-4xl font-bold leading-tight text-foreground sm:text-5xl">Your next job starts<br />with your expertise.</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">Create a RYDEX provider account for your business. Register your local government area so our team knows where you are based.</p>
          <ol className="mt-8 space-y-4" aria-label="Provider registration steps">
            {['Register your business details', 'Verify email & set your password', 'Complete verification in the app'].map((label, index) => <li key={label} className="flex items-center gap-4 text-base"><span className={index + 1 === currentStep ? 'signup-step signup-step-active' : 'signup-step'}>{String(index + 1).padStart(2, '0')}</span><span className={index + 1 === currentStep ? 'font-semibold text-foreground' : 'text-muted-foreground'}>{label}</span></li>)}
          </ol>
          <p className="mt-8 flex items-start gap-3 text-base leading-relaxed text-muted-foreground"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-foreground" />Your account stays pending until provider approval. Registration does not guarantee jobs or earnings.</p>
        </div>
        <div className="signup-paper rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xl sm:p-8">
          {!complete && <div className="mb-6 border-b border-border pb-6"><p className="signup-kicker text-sm font-semibold">STEP {currentStep} OF 3</p><h3 className="mt-2 text-2xl font-bold">{ticket ? 'Verify & secure your account' : 'Register as a provider'}</h3><p className="mt-2 text-base text-muted-foreground">{ticket ? 'One more step before app onboarding.' : 'All fields are required.'}</p></div>}
          {error && <p role="alert" className="signup-error mb-6 flex items-start gap-3 rounded-lg border p-4 text-base"><AlertCircle className="mt-1 h-5 w-5 shrink-0" /><span>{error}</span></p>}
          {complete ? <ProviderSignupSuccess account={complete} /> : ticket ? <ProviderVerificationForm email={ticket.email} onSubmit={verify.mutate} onResend={() => { verify.reset(); resend.mutate(ticket.ticket); }} onBack={reset} isPending={verify.isPending} isResending={resend.isPending} resendSeconds={resendSeconds} /> : <ProviderRegistrationForm onSubmit={start.mutate} isPending={start.isPending} />}
        </div>
      </div>
    </section>
    </ProviderSignupBoundary>
  );
}
