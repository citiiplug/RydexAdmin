import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, CheckCircle, XCircle, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn, formatDateTime, formatCurrency } from '@/lib/utils';
import { decideRefund, getRefunds } from '@/services/financeService';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  requested: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  processed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  failed: 'bg-red-100 text-red-700',
};

export default function Refunds() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();
  const { data: refunds = [], isLoading, error, refetch } = useQuery({
    queryKey: ['finance', 'refunds'],
    queryFn: getRefunds,
    refetchInterval: 30000,
  });
  const decisionMutation = useMutation({
    mutationFn: decideRefund,
    onSuccess: (response) => {
      toast.success(`Refund ${response.data.status}`);
      queryClient.invalidateQueries({ queryKey: ['finance', 'refunds'] });
    },
    onError: (err: Error) => toast.error(err.message || 'Refund action failed'),
  });

  const filtered = refunds.filter((refund) => {
    const terms = [refund.id, refund.request_id ?? '', refund.requested_by ?? '', refund.payment_id];
    const matchesSearch = !search || terms.some((term) => term.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (statusFilter === 'all' || refund.status === statusFilter);
  });
  const amountFor = (status: string) => refunds
    .filter((refund) => refund.status === status)
    .reduce((sum, refund) => sum + Number(refund.amount_minor || 0), 0) / 100;

  const actOnRefund = (refundId: string, decision: 'approve' | 'reject') => {
    const notes = decision === 'reject' ? window.prompt('Enter the reason for rejecting this refund:')?.trim() : undefined;
    if (decision === 'reject' && !notes) return;
    if (decision === 'approve' && !window.confirm('Approve and submit this refund for processing?')) return;
    decisionMutation.mutate({ refund_id: refundId, decision, notes });
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Refund Management</h1>
          <p className="page-subtitle">Review and process customer refund requests</p>
        </div>
        <button onClick={() => refetch()} disabled={isLoading} className="btn-secondary"><RefreshCw className="w-4 h-4" /> Refresh</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Loaded Requests', value: refunds.length, color: 'text-foreground', bg: 'bg-white' },
          { label: 'Requested', value: formatCurrency(amountFor('requested')), color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Processing', value: formatCurrency(amountFor('processing')), color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
          { label: 'Processed', value: formatCurrency(amountFor('processed')), color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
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
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search request, refund, or payment ID..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="input-field w-auto min-w-[160px]">
            <option value="all">All Statuses</option>
            {['requested', 'approved', 'rejected', 'processing', 'processed', 'failed'].map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
      </div>

      <div className="section-card">
        {isLoading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-destructive"><AlertCircle className="w-5 h-5 inline mr-2" />Failed to load refunds: {(error as Error).message}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Request ID</th><th>Customer ID</th><th>Payment ID</th><th>Original Amount</th><th>Refund Amount</th><th>Reason</th><th>Status</th><th>Requested</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((refund) => (
                  <tr key={refund.id}>
                    <td className="font-mono text-xs text-primary">{refund.request_id?.slice(0, 10) || '—'}</td>
                    <td className="font-mono text-xs">{refund.payments?.customer_id?.slice(0, 10) || refund.requested_by?.slice(0, 10) || '—'}</td>
                    <td className="font-mono text-xs">{refund.payment_id.slice(0, 10)}</td>
                    <td className="text-sm">{refund.payments?.amount_minor == null ? '—' : formatCurrency(Number(refund.payments.amount_minor) / 100)}</td>
                    <td className="text-sm font-semibold text-destructive">{formatCurrency(Number(refund.amount_minor) / 100)}</td>
                    <td className="text-xs text-muted-foreground max-w-[200px] truncate" title={refund.reason || ''}>{refund.reason || 'No reason provided'}</td>
                    <td><span className={cn('status-badge', statusColors[refund.status] || 'bg-muted')}>{refund.status}</span></td>
                    <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(refund.created_at)}</td>
                    <td><div className="flex items-center gap-2">
                      {refund.status === 'requested' && <>
                        <button disabled={decisionMutation.isPending} onClick={() => actOnRefund(refund.id, 'approve')} className="p-1.5 rounded hover:bg-green-50" title="Approve refund"><CheckCircle className="w-3.5 h-3.5 text-green-600" /></button>
                        <button disabled={decisionMutation.isPending} onClick={() => actOnRefund(refund.id, 'reject')} className="p-1.5 rounded hover:bg-red-50" title="Reject refund"><XCircle className="w-3.5 h-3.5 text-red-600" /></button>
                      </>}
                    </div></td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={9} className="py-10 text-center text-sm text-muted-foreground">No refunds match this filter.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground">Showing up to 100 latest refund records.</div>
      </div>
    </AdminLayout>
  );
}
