import { useState } from 'react';
import { Search, CheckCircle, XCircle, Eye, RefreshCw } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { formatDateTime, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const MOCK_REFUNDS = [
  { id: 'ref-001', jobId: 'RXD-10498', txId: 'TXN-20261004-0021', customer: 'Babatunde Olanrewaju', provider: 'Kemi Adeyemi', originalAmount: 35000, refundAmount: 35000, reason: 'Poor workmanship — brakes still grinding after service', status: 'under_review', requestedAt: '2026-10-05T09:00:00Z', approvedBy: 'Tunde Fashola', priority: 'high' },
  { id: 'ref-002', jobId: 'RXD-10445', txId: 'TXN-20261003-0018', customer: 'Dele Adeleke', provider: 'John Okafor', originalAmount: 28000, refundAmount: 14000, reason: 'Partial refund — customer charged for parts not replaced', status: 'approved', requestedAt: '2026-10-04T14:30:00Z', approvedBy: 'Chukwudi Eze', priority: 'medium' },
  { id: 'ref-003', jobId: 'RXD-10401', txId: 'TXN-20261001-0008', customer: 'Adaeze Okonkwo', provider: 'Emeka Nwosu', originalAmount: 18000, refundAmount: 18000, reason: 'Provider failed to complete service due to lack of parts', status: 'completed', requestedAt: '2026-10-01T11:00:00Z', approvedBy: 'Chukwudi Eze', priority: 'low' },
  { id: 'ref-004', jobId: 'RXD-10412', txId: 'TXN-20261003-0021', customer: 'Gbenga Afolabi', provider: 'Emeka Nwosu', originalAmount: 95000, refundAmount: 50000, reason: 'Vehicle damaged during service — partial refund requested', status: 'open', requestedAt: '2026-10-03T16:00:00Z', approvedBy: undefined, priority: 'critical' },
];

const statusColors: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  under_review: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  processing: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export default function Refunds() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = MOCK_REFUNDS.filter((r) => {
    const matchSearch = !search || r.jobId.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Refund Management</h1>
          <p className="page-subtitle">Review and process customer refund requests</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700">
            18 Pending Action
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total Requested', count: '₦658K', bg: 'bg-white' },
          { label: 'Pending Review', count: 8, bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' },
          { label: 'Approved', count: 6, bg: 'bg-green-50 border-green-200', color: 'text-green-700' },
          { label: 'Completed', count: 142, bg: 'bg-green-50 border-green-200', color: 'text-green-700' },
          { label: 'Rejected', count: 34, bg: 'bg-red-50 border-red-200', color: 'text-red-700' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-4 border', s.bg)}>
            <div className={cn('text-2xl font-bold', s.color ?? 'text-foreground')}>{s.count}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by job ID, customer..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto min-w-[160px]">
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Customer</th>
                <th>Provider</th>
                <th>Original</th>
                <th>Refund Amount</th>
                <th>Reason</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Requested</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((refund) => (
                <tr key={refund.id}>
                  <td className="font-mono text-xs font-bold text-primary">{refund.jobId}</td>
                  <td className="text-sm font-medium">{refund.customer}</td>
                  <td className="text-sm">{refund.provider}</td>
                  <td className="text-sm">{formatCurrency(refund.originalAmount)}</td>
                  <td className="text-sm font-semibold text-destructive">{formatCurrency(refund.refundAmount)}</td>
                  <td className="text-xs text-muted-foreground max-w-[200px] truncate">{refund.reason}</td>
                  <td><span className={cn('status-badge', priorityColors[refund.priority])}>{refund.priority}</span></td>
                  <td><span className={cn('status-badge', statusColors[refund.status])}>{refund.status.replace('_', ' ')}</span></td>
                  <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(refund.requestedAt)}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 rounded hover:bg-muted" title="View"><Eye className="w-3.5 h-3.5 text-muted-foreground" /></button>
                      {(refund.status === 'open' || refund.status === 'under_review') && (
                        <>
                          <button onClick={() => toast.success(`Refund for ${refund.jobId} approved`)} className="p-1.5 rounded hover:bg-green-50" title="Approve">
                            <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                          </button>
                          <button onClick={() => toast.error(`Refund for ${refund.jobId} rejected`)} className="p-1.5 rounded hover:bg-red-50" title="Reject">
                            <XCircle className="w-3.5 h-3.5 text-red-600" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
