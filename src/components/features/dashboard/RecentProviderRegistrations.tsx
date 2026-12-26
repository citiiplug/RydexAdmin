import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, ArrowUpRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface RecentProviderRecord { id: string; business_name: string; local_government_area: string | null; verification_status: string; created_at: string }
export default function RecentProviderRegistrations() {
  const { data = [], isLoading, error, refetch } = useQuery({
    queryKey: ['recent-provider-registrations'],
    queryFn: async (): Promise<RecentProviderRecord[]> => {
      const { data, error } = await supabase.from('providers').select('id, business_name, local_government_area, verification_status, created_at').order('created_at', { ascending: false }).limit(5);
      if (error) throw new Error(error.message);
      return data || [];
    }, staleTime: 15000, refetchInterval: 30000,
  });
  useEffect(() => { if (error) toast.error('Unable to load recent provider registrations. Please retry.'); }, [error]);
  return (
    <section className="section-card mb-6" aria-labelledby="recent-provider-title">
      <div className="section-card-header flex-wrap gap-3"><div><h2 id="recent-provider-title" className="text-lg font-semibold">Recent Provider Registrations</h2><p className="mt-1 text-sm text-muted-foreground">Latest five registrations and their declared local government areas.</p></div><Link to="/providers" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">View all providers<ArrowUpRight className="h-4 w-4" /></Link></div>
      {error ? <div role="alert" className="flex flex-wrap items-center gap-3 p-6 text-base"><AlertCircle className="h-5 w-5 text-destructive" />Could not load registrations.<button type="button" onClick={() => void refetch()} className="btn-secondary min-h-11">Retry</button></div> : isLoading ? <p className="p-6 text-base text-muted-foreground" role="status">Loading provider registrations…</p> : data.length === 0 ? <p className="p-6 text-base text-muted-foreground">No providers have registered yet. New registrations will appear here.</p> : <div className="divide-y divide-border">{data.map((provider) => <Link key={provider.id} to={`/providers/${provider.id}`} className="grid min-h-16 grid-cols-1 gap-3 px-6 py-4 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[1.3fr_1fr_auto]"><div className="min-w-0"><p className="truncate text-base font-semibold">{provider.business_name || 'Unnamed business'}</p><p className="mt-1 text-sm text-muted-foreground">Registered {new Date(provider.created_at).toLocaleDateString('en-GB')}</p></div><div className="flex items-center gap-2 text-base"><MapPin className="h-4 w-4 shrink-0 text-muted-foreground" /><span className="break-words">{provider.local_government_area || 'LGA not provided'}</span></div><span className="self-center text-sm font-medium capitalize text-foreground">{provider.verification_status.replace(/_/g, ' ')}</span></Link>)}</div>}
    </section>
  );
}
