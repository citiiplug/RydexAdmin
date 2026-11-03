import { MapPin, FileCheck } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Provider } from '@/types';

interface ProviderRegistrationDetailsProps { provider: Provider }
export default function ProviderRegistrationDetails({ provider }: ProviderRegistrationDetailsProps) {
  return (
    <div className="mt-4 space-y-4 rounded-xl border border-border bg-muted/30 p-4">
      <div className="flex items-start gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" /><div className="min-w-0"><p className="text-sm text-muted-foreground">Local government area</p><p className="mt-1 break-words text-base font-semibold">{provider.localGovernmentArea || 'Not provided'}</p><p className="mt-1 text-xs text-muted-foreground">Declared at registration; separate from service coverage.</p></div></div>
      {provider.termsAcceptedAt && <div className="flex items-start gap-3"><FileCheck className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="text-sm text-muted-foreground">Registration terms accepted</p><p className="mt-1 text-sm font-medium">{formatDate(provider.termsAcceptedAt)}</p><p className="mt-1 text-xs text-muted-foreground">Version {provider.termsVersion || 'Not recorded'}</p></div></div>}
    </div>
  );
}
