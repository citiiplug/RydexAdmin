import { useState } from 'react';
import { Search, Filter, Eye, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_REQUESTS, formatDateTime } from '@/data/mockData';
import { cn } from '@/lib/utils';
import type { RequestStatus, ServiceType } from '@/types';

const statusConfig: Record<RequestStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-blue-100 text-blue-700' },
  matching: { label: 'Matching', className: 'bg-purple-100 text-purple-700' },
  provider_found: { label: 'Provider Found', className: 'bg-teal-100 text-teal-700' },
  accepted: { label: 'Accepted', className: 'bg-cyan-100 text-cyan-700' },
  en_route: { label: 'En Route', className: 'bg-amber-100 text-amber-700' },
  arrived: { label: 'Arrived', className: 'bg-indigo-100 text-indigo-700' },
  diagnosing: { label: 'Diagnosing', className: 'bg-violet-100 text-violet-700' },
  awaiting_approval: { label: 'Awaiting Approval', className: 'bg-yellow-100 text-yellow-700' },
  in_progress: { label: 'In Progress', className: 'bg-orange-100 text-orange-700' },
  completed: { label: 'Completed', className: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700' },
  disputed: { label: 'Disputed', className: 'bg-red-100 text-red-800' },
};

const serviceTypeConfig: Record<ServiceType, { label: string; className: string }> = {
  quick_repair: { label: 'Quick Repair', className: 'bg-amber-100 text-amber-700' },
  towing: { label: 'Towing', className: 'bg-blue-100 text-blue-700' },
  not_sure: { label: 'Not Sure', className: 'bg-purple-100 text-purple-700' },
  emergency: { label: 'Emergency', className: 'bg-red-100 text-red-700' },
};

export default function RequestList() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const navigate = useNavigate();

  const filtered = MOCK_REQUESTS.filter((r) => {
    const matchSearch = !search || r.id.toLowerCase().includes(search.toLowerCase()) || r.customerName.toLowerCase().includes(search.toLowerCase()) || (r.providerName ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchType = typeFilter === 'all' || r.serviceType === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Requests</h1>
          <p className="page-subtitle">All customer service requests across the platform</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
            <div className="live-dot" />
            <span className="text-xs font-semibold text-green-700">234 Active</span>
          </div>
          <button className="btn-secondary"><RefreshCw className="w-4 h-4" /> Refresh</button>
        </div>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Active', count: 234, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
          { label: 'Matching', count: 45, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
          { label: 'En Route', count: 89, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'In Progress', count: 100, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
          { label: 'Completed Today', count: 412, color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
          { label: 'Disputed', count: 29, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-3 border', s.bg)}>
            <div className={cn('text-xl font-bold', s.color)}>{s.count}</div>
            <div className="text-[11px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by ID, customer, provider..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto min-w-[160px]">
            <option value="all">All Status</option>
            {Object.entries(statusConfig).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field w-auto min-w-[140px]">
            <option value="all">All Types</option>
            {Object.entries(serviceTypeConfig).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
          <button className="btn-secondary"><Filter className="w-4 h-4" /> More</button>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Requests ({filtered.length})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Service Type</th>
                <th>Problem</th>
                <th>Provider</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Amount</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((req) => {
                const statusInfo = statusConfig[req.status];
                const typeInfo = serviceTypeConfig[req.serviceType];
                return (
                  <tr key={req.id} className="cursor-pointer" onClick={() => navigate(`/jobs/${req.id}`)}>
                    <td className="font-mono text-xs font-bold text-primary">{req.id}</td>
                    <td className="font-medium text-sm whitespace-nowrap">{req.customerName}</td>
                    <td className="text-xs text-muted-foreground">{req.vehicleInfo}</td>
                    <td><span className={cn('status-badge', typeInfo.className)}>{typeInfo.label}</span></td>
                    <td className="text-xs text-muted-foreground max-w-[160px] truncate">{req.problem}</td>
                    <td className="text-sm">{req.providerName ?? <span className="text-muted-foreground italic text-xs">Unassigned</span>}</td>
                    <td><span className={cn('status-badge', statusInfo.className)}>{statusInfo.label}</span></td>
                    <td>
                      <span className={cn('status-badge',
                        req.paymentStatus === 'held' && 'bg-amber-100 text-amber-700',
                        req.paymentStatus === 'released' && 'bg-green-100 text-green-700',
                        req.paymentStatus === 'pending' && 'bg-gray-100 text-gray-600',
                        req.paymentStatus === 'disputed' && 'bg-red-100 text-red-700',
                        req.paymentStatus === 'refunded' && 'bg-purple-100 text-purple-700',
                      )}>
                        {req.paymentStatus ?? 'pending'}
                      </span>
                    </td>
                    <td className="text-sm font-medium">{req.amount ? `₦${req.amount.toLocaleString()}` : '-'}</td>
                    <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(req.createdAt)}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button className="p-1.5 rounded hover:bg-muted" onClick={() => navigate(`/jobs/${req.id}`)}>
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
