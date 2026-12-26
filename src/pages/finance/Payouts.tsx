import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, CheckCircle, Wallet, Loader2, AlertCircle } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn, formatDateTime, formatCurrency } from '@/lib/utils';
import { decidePayout, getPayouts, type PayoutRecord } from '@/services/financeService';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  paid: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  rejected: 'bg-gray-100 text-gray-600',
};

function payoutAccount(payout: PayoutRecord) {
  return Array.isArray(payout.payout_accounts) ? payout.payout_accounts[0] : payout.payout_accounts;
}

export default function Payouts() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();
  const { data: payouts = [], isLoading, error, refetch } = useQuery({
    queryKey: ['finance', 'payouts'],
    queryFn: getPayouts,
    refetchInterval: 30000,
  });
  const decisionMutation = useMutation({
    mutationFn: decidePayout,
    onSuccess: (response) => {
      toast.success(response.data.manual ? 'Approved for manual settlement' : `Payout ${response.data.status}`);
      queryClient.invalidateQueries({ queryKey: ['finance', 'payouts'] });
    },
    onError: (err: Error) => toast.error(err.message || 'Payout action failed'),
  });

  const filtered = payouts.filter((payout) => {
    const accountName = payoutAccount(payout)?.account_name ?? '';
    const matchSearch = !search || [payout.id, payout.user_id, accountName].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );
    return matchSearch && (statusFilter === 'all' || payout.status === statusFilter);
  });
  const sumFor = (status: string) => payouts
    .filter((payout) => payout.status === status)
    .reduce((sum, payout) => sum + Number(payout.amount_minor || 0), 0) / 100;

  const actOnPayout = (payout: PayoutRecord, decision: 'approve' | 'reject' | 'mark_paid' | 'mark_failed') => {
    let reason: string | undefined;
    if (decision === 'reject' || decision === 'mark_failed') {
      reason = window.prompt('Enter a reason for this action:')?.trim();
      if (!reason) return;
    } else if (!window.confirm(`Confirm ${decision.replace('_', ' ')} for payout ${payout.id.slice(0, 8)}?`)) {
      return;
    }
    decisionMutation.mutate({ payout_id: payout.id, decision, reason });
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Provider Payouts</h1>
          <p className="page-subtitle">Live payout queue from the finance service</p>
        </div>
        <button onClick={() => refetch()} disabled={isLoading} className="btn-secondary">
          <CheckCircle className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Loaded Payouts', value: payouts.length, color: 'text-foreground', bg: 'bg-white' },
          { label: 'Pending', value: formatCurrency(sumFor('pending')), color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Processing', value: formatCurrency(sumFor('processing')), color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
          { label: 'Paid', value: formatCurrency(sumFor('paid')), color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
        ].map((stat) => (
          <div key={stat.label} className={cn('rounded-xl p-4 border', stat.bg)}>
            <div className={cn('text-2xl font-bold', stat.color)}>{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search provider, payout ID..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="input-field w-auto">
            <option value="all">All Statuses</option>
            {['pending', 'approved', 'processing', 'paid', 'failed', 'rejected'].map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
      </div>

      <div className="section-card">
        {isLoading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-destructive"><AlertCircle className="w-5 h-5 inline mr-2" />Failed to load payouts: {(error as Error).message}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Provider / Account</th><th>Payout ID</th><th>Amount</th><th>Bank Account</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((payout) => {
                  const account = payoutAccount(payout);
                  return (
                    <tr key={payout.id}>
                      <td className="font-semibold text-sm">{account?.account_name || `Provider ${payout.user_id.slice(0, 8)}`}</td>
                      <td className="font-mono text-xs text-primary">{payout.id.slice(0, 12)}</td>
                      <td className="text-sm font-bold">{formatCurrency(Number(payout.amount_minor) / 100)}</td>
                      <td className="text-xs">{account?.bank_code || 'Bank'} · {account?.account_number || 'Unavailable'}</td>
                      <td><span className={cn('status-badge', statusColors[payout.status] || 'bg-muted')}>{payout.status}</span></td>
                      <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(payout.created_at)}</td>
                      <td><div className="flex gap-2">
                        {payout.status === 'pending' && <>
                          <button disabled={decisionMutation.isPending || !account?.is_verified} onClick={() => actOnPayout(payout, 'approve')} className="text-xs text-green-700 disabled:opacity-40" title={!account?.is_verified ? 'Payout account is not verified' : 'Approve payout'}>Approve</button>
                          <button disabled={decisionMutation.isPending} onClick={() => actOnPayout(payout, 'reject')} className="text-xs text-destructive">Reject</button>
                        </>}
                        {['approved', 'processing'].includes(payout.status) && <>
                          <button disabled={decisionMutation.isPending} onClick={() => actOnPayout(payout, 'mark_paid')} className="text-xs text-green-700">Mark paid</button>
                          <button disabled={decisionMutation.isPending} onClick={() => actOnPayout(payout, 'mark_failed')} className="text-xs text-destructive">Mark failed</button>
                        </>}
                      </div></td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-sm text-muted-foreground">No payouts match this filter.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground">Showing up to 100 latest payout records. Sensitive account numbers are masked by the server.</div>
      </div>
    </AdminLayout>
  );
}
