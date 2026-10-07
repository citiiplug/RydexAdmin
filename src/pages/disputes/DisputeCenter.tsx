import { useState } from 'react';
import { Search, Eye, AlertTriangle, CheckCircle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_DISPUTES, formatDateTime, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  under_review: 'bg-amber-100 text-amber-700',
  awaiting_info: 'bg-purple-100 text-purple-700',
  resolved: 'bg-green-100 text-green-700',
  escalated: 'bg-red-100 text-red-700',
  closed: 'bg-gray-100 text-gray-600',
};

const categoryLabels: Record<string, string> = {
  poor_workmanship: 'Poor Workmanship',
  incomplete_service: 'Incomplete Service',
  incorrect_diagnosis: 'Incorrect Diagnosis',
  unexpected_charge: 'Unexpected Charge',
  unapproved_work: 'Unapproved Work',
  vehicle_damage: 'Vehicle Damage',
  provider_misconduct: 'Provider Misconduct',
  customer_misconduct: 'Customer Misconduct',
  payment_issue: 'Payment Issue',
  other: 'Other',
};

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export default function DisputeCenter() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(MOCK_DISPUTES[0]);
  const navigate = useNavigate();

  const filtered = MOCK_DISPUTES.filter((d) => {
    const matchSearch = !search || d.jobId.toLowerCase().includes(search.toLowerCase()) || d.customerName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dispute Centre</h1>
          <p className="page-subtitle">Manage and resolve customer and provider disputes</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5" /> 29 Open Disputes
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Open', count: 12, bg: 'bg-blue-50 border-blue-200', color: 'text-blue-700' },
          { label: 'Under Review', count: 8, bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' },
          { label: 'Escalated', count: 3, bg: 'bg-red-50 border-red-200', color: 'text-red-700' },
          { label: 'Resolved (Month)', count: 47, bg: 'bg-green-50 border-green-200', color: 'text-green-700' },
          { label: 'Avg Resolution', count: '2.4d', bg: 'bg-white', color: 'text-foreground' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-4 border', s.bg)}>
            <div className={cn('text-2xl font-bold', s.color)}>{s.count}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dispute List */}
        <div className="section-card">
          <div className="p-4 border-b border-border space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search disputes..." className="input-field pl-9" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-full">
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="under_review">Under Review</option>
              <option value="escalated">Escalated</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div className="divide-y divide-border overflow-y-auto" style={{ maxHeight: 600 }}>
            {(filtered.length > 0 ? filtered : MOCK_DISPUTES).map((dispute) => (
              <div
                key={dispute.id}
                className={cn('p-4 cursor-pointer hover:bg-muted/30 transition-colors', selected?.id === dispute.id && 'bg-primary/5 border-l-2 border-primary')}
                onClick={() => setSelected(dispute)}
              >
                <div className="flex items-start justify-between mb-1">
                  <span className="font-mono text-xs font-bold text-primary">{dispute.jobId}</span>
                  <span className={cn('status-badge', priorityColors[dispute.priority])}>{dispute.priority}</span>
                </div>
                <div className="text-sm font-medium">{dispute.customerName}</div>
                <div className="text-xs text-muted-foreground">{categoryLabels[dispute.category]}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className={cn('status-badge', statusColors[dispute.status])}>{dispute.status.replace('_', ' ')}</span>
                  <span className="text-xs font-semibold text-destructive">{formatCurrency(dispute.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dispute Detail */}
        {selected && (
          <div className="lg:col-span-2 space-y-4">
            <div className="section-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-lg text-primary">{selected.jobId}</span>
                    <span className={cn('status-badge', statusColors[selected.status])}>{selected.status.replace('_', ' ')}</span>
                    <span className={cn('status-badge', priorityColors[selected.priority])}>{selected.priority} priority</span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Opened {formatDateTime(selected.createdAt)} • Dispute ID: {selected.id}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-destructive">{formatCurrency(selected.amount)}</div>
                  <div className="text-xs text-muted-foreground">Disputed Amount</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground mb-1">Customer</div>
                  <div className="font-semibold text-sm">{selected.customerName}</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground mb-1">Provider</div>
                  <div className="font-semibold text-sm">{selected.providerName}</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground mb-1">Category</div>
                  <div className="font-semibold text-sm">{categoryLabels[selected.category]}</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-xs text-muted-foreground mb-1">Assigned To</div>
                  <div className="font-semibold text-sm">{selected.assignedTo ?? 'Unassigned'}</div>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs text-muted-foreground mb-2 uppercase font-semibold tracking-wide">Customer Description</div>
                <div className="p-3 bg-muted/50 rounded-lg text-sm">{selected.description}</div>
              </div>

              <div className="mb-4">
                <div className="text-xs text-muted-foreground mb-2 uppercase font-semibold tracking-wide">Resolution Notes</div>
                <textarea className="input-field resize-none h-20 text-sm" placeholder="Add resolution notes, findings, or decision rationale..." />
              </div>

              <div className="flex flex-wrap gap-2">
                <button onClick={() => toast.success(`Dispute ${selected.jobId} resolved — provider corrective work ordered`)} className="btn-primary text-xs" style={{ background: 'hsl(142 71% 45%)' }}>
                  <CheckCircle className="w-3.5 h-3.5" /> Resolve — Corrective Work
                </button>
                <button onClick={() => toast.success(`Partial refund approved for ${selected.jobId}`)} className="btn-secondary text-xs">
                  Partial Refund
                </button>
                <button onClick={() => toast.success(`Full refund approved for ${selected.jobId}`)} className="btn-secondary text-xs">
                  Full Refund
                </button>
                <button onClick={() => toast.warning(`Dispute ${selected.jobId} escalated`)} className="btn-danger text-xs">
                  <AlertTriangle className="w-3.5 h-3.5" /> Escalate
                </button>
                <button className="btn-secondary text-xs">
                  <MessageSquare className="w-3.5 h-3.5" /> Contact Customer
                </button>
                <button className="btn-secondary text-xs">
                  <MessageSquare className="w-3.5 h-3.5" /> Contact Provider
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
