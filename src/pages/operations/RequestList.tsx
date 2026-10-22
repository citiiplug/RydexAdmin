import { useState } from 'react';
import { Search, RotateCw, Radio, Eye, AlertCircle, X, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { formatCurrency, formatDateTime, cn } from '@/lib/utils';
import { REQUEST_STATUS_CONFIG, SERVICE_TYPE_CONFIG } from '@/lib/constants';
import type { RequestStatus, ServiceType } from '@/types';
import { useServiceRequests } from '@/hooks/useServiceRequests';

const statusConfig = REQUEST_STATUS_CONFIG;
const serviceTypeConfig = SERVICE_TYPE_CONFIG;

export default function RequestList() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const navigate = useNavigate();

  const {
    requests,
    stats,
    isLoading,
    isLiveConnected,
    error,
    refetch,
  } = useServiceRequests({
    search,
    status: statusFilter,
    serviceType: typeFilter,
  });

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
  };

  const hasActiveFilters = search !== '' || statusFilter !== 'all' || typeFilter !== 'all';

  return (
    <AdminLayout>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">Service Requests</h1>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
                isLiveConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              )}
            >
              <Radio className={cn('w-3 h-3', isLiveConnected && 'animate-pulse text-emerald-600')} />
              {isLiveConnected ? 'Live Supabase' : 'Offline Preview'}
            </span>
          </div>
          <p className="page-subtitle">
            {stats.total.toLocaleString()} total customer service requests across the platform
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
            <div className="live-dot" />
            <span className="text-xs font-semibold text-green-700">
              {stats.active.toLocaleString()} Active Jobs
            </span>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="btn-secondary"
            title="Refresh service requests"
          >
            <RotateCw className={cn('w-4 h-4', isLoading && 'animate-spin text-primary')} />
            Refresh
          </button>
        </div>
      </div>

      {/* Status Summary Badges (Interactive Filters) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Active', key: 'active', count: stats.active, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
          { label: 'Matching', key: 'matching', count: stats.matching, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
          { label: 'En Route', key: 'en_route', count: stats.enRoute, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'In Progress', key: 'in_progress', count: stats.inProgress, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
          { label: 'Completed', key: 'completed', count: stats.completed, color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
          { label: 'Disputed', key: 'disputed', count: stats.disputed, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
        ].map((s) => (
          <div
            key={s.label}
            onClick={() => setStatusFilter((curr) => (curr === s.key ? 'all' : s.key))}
            className={cn(
              'rounded-xl p-3 border cursor-pointer transition-all hover:shadow-sm',
              s.bg,
              statusFilter === s.key && 'ring-2 ring-primary ring-offset-1'
            )}
          >
            <div className={cn('text-xl font-bold', s.color)}>{s.count.toLocaleString()}</div>
            <div className="text-[11px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters Card */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, customer, provider, description..."
              className="input-field pl-9 w-full"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[160px]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active (All Non-completed)</option>
            {Object.entries(statusConfig).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input-field w-auto min-w-[140px]"
          >
            <option value="all">All Types</option>
            {Object.entries(serviceTypeConfig).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="btn-secondary text-xs"
              title="Clear all active filters"
            >
              <X className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button onClick={() => refetch()} className="btn-secondary text-xs">
            Retry
          </button>
        </div>
      )}

      {/* Table Section */}
      <div className="section-card">
        <div className="section-card-header flex items-center justify-between">
          <div className="section-card-title">
            Requests ({requests.length})
            {hasActiveFilters && (
              <span className="text-xs font-normal text-muted-foreground ml-2">
                (filtered from {stats.total.toLocaleString()} total)
              </span>
            )}
          </div>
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
              {isLoading ? (
                // Loading Skeleton Rows
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td><div className="h-4 w-20 bg-muted rounded" /></td>
                    <td><div className="h-4 w-28 bg-muted rounded" /></td>
                    <td><div className="h-4 w-24 bg-muted rounded" /></td>
                    <td><div className="h-5 w-20 bg-muted rounded-full" /></td>
                    <td><div className="h-4 w-32 bg-muted rounded" /></td>
                    <td><div className="h-4 w-24 bg-muted rounded" /></td>
                    <td><div className="h-5 w-16 bg-muted rounded-full" /></td>
                    <td><div className="h-5 w-16 bg-muted rounded-full" /></td>
                    <td><div className="h-4 w-16 bg-muted rounded" /></td>
                    <td><div className="h-4 w-20 bg-muted rounded" /></td>
                    <td><div className="h-6 w-6 bg-muted rounded" /></td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                // Empty State
                <tr>
                  <td colSpan={11} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                        <Wrench className="w-6 h-6 text-muted-foreground" />
                      </div>
                      <p className="text-base font-semibold text-foreground">No service requests found</p>
                      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                        {hasActiveFilters
                          ? 'Try adjusting your search query or filter options to see matching requests.'
                          : 'No service requests have been recorded yet.'}
                      </p>
                      {hasActiveFilters && (
                        <button onClick={clearFilters} className="btn-secondary mt-4 text-xs">
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const statusInfo = statusConfig[req.status] ?? {
                    label: req.status.replace(/_/g, ' '),
                    className: 'bg-gray-100 text-gray-700',
                  };
                  const typeInfo = serviceTypeConfig[req.serviceType] ?? {
                    label: req.serviceType.replace(/_/g, ' '),
                    className: 'bg-gray-100 text-gray-700',
                  };

                  return (
                    <tr
                      key={req.id}
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => navigate(`/jobs/${req.id}`)}
                    >
                      <td className="font-mono text-xs font-bold text-primary max-w-[120px] truncate" title={req.id}>
                        {req.id.length > 12 ? `${req.id.slice(0, 8)}...` : req.id}
                      </td>
                      <td className="font-medium text-sm whitespace-nowrap">{req.customerName}</td>
                      <td className="text-xs text-muted-foreground max-w-[160px] truncate" title={req.vehicleInfo}>
                        {req.vehicleInfo || 'Vehicle'}
                      </td>
                      <td>
                        <span className={cn('status-badge text-[11px]', typeInfo.className)}>
                          {typeInfo.label}
                        </span>
                      </td>
                      <td className="text-xs text-muted-foreground max-w-[180px] truncate" title={req.problem}>
                        {req.problem}
                      </td>
                      <td className="text-sm">
                        {req.providerName ? (
                          <span className="font-medium">{req.providerName}</span>
                        ) : (
                          <span className="text-muted-foreground italic text-xs">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <span className={cn('status-badge text-[11px]', statusInfo.className)}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        <span
                          className={cn(
                            'status-badge text-[11px]',
                            req.paymentStatus === 'held' && 'bg-amber-100 text-amber-700',
                            req.paymentStatus === 'released' && 'bg-green-100 text-green-700',
                            req.paymentStatus === 'pending' && 'bg-gray-100 text-gray-600',
                            req.paymentStatus === 'disputed' && 'bg-red-100 text-red-700',
                            req.paymentStatus === 'refunded' && 'bg-purple-100 text-purple-700'
                          )}
                        >
                          {req.paymentStatus ?? 'pending'}
                        </span>
                      </td>
                      <td className="text-sm font-medium">
                        {req.amount ? formatCurrency(req.amount) : '—'}
                      </td>
                      <td className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(req.createdAt)}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          onClick={() => navigate(`/jobs/${req.id}`)}
                          title="View job details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
