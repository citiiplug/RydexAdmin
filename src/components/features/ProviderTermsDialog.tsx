import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { PROVIDER_TERMS_VERSION } from '@/lib/providerRegistrationValidation';

const TERMS = [
  { title: 'Accurate registration information', text: 'Provide your own name, a business name you are authorised to use, an accessible email and phone number, and your actual local government area. You are responsible for keeping these details accurate.' },
  { title: 'Account security', text: 'Verify your email and choose a secure password. Keep your verification codes and password private. Do not create an account for someone else without their permission.' },
  { title: 'Verification and approval', text: 'Account creation does not mean provider approval. CARIM may request identity, business, professional and payout documents during app onboarding. Customer jobs remain subject to provider approval and platform requirements.' },
  { title: 'Use of your registration details', text: 'CARIM uses the details you submit to create and manage your provider account, review your registration and contact you about verification or account matters. Registration does not opt you into promotional messages.' },
  { title: 'Service and earnings requirements', text: 'Registration does not guarantee jobs, earnings or a particular payout schedule. Additional service, safety, pricing and payment terms are presented during app onboarding before you start accepting work.' },
  { title: 'Questions about registration', text: 'Contact info@compellersdigitals.com if you need help correcting registration details or have questions about these registration terms.' },
];
export default function ProviderTermsDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild><button type="button" className="signup-link">Terms & conditions</button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-foreground/60 backdrop-blur-sm" />
        <Dialog.Content className="provider-registration fixed left-1/2 top-1/2 z-[61] max-h-[85vh] w-[calc(100%_-_2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl sm:p-8">
          <Dialog.Title className="pr-12 text-2xl font-bold">Provider Registration Terms</Dialog.Title>
          <Dialog.Description className="mt-2 text-base leading-relaxed text-muted-foreground">Version {PROVIDER_TERMS_VERSION}. These terms cover website registration; service and payout terms are provided during app onboarding.</Dialog.Description>
          <div className="mt-6 space-y-6">{TERMS.map((term, index) => <section key={term.title}><h3 className="text-lg font-semibold">{index + 1}. {term.title}</h3><p className="mt-2 text-base leading-relaxed text-muted-foreground">{term.text}</p></section>)}</div>
          <Dialog.Close asChild><button type="button" aria-label="Close registration terms" className="signup-close absolute right-4 top-4"><X className="h-5 w-5" /></button></Dialog.Close>
          <Dialog.Close asChild><button type="button" className="signup-secondary mt-8 w-full">Back to registration</button></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
