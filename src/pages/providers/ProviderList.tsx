import { useState } from 'react';
import {
  Search,
  Eye,
  UserCheck,
  UserX,
  Flag,
  RotateCw,
  Radio,
  Star,
  Plus,
  AlertCircle,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import type { ProviderStatus, Provider } from '@/types';
import { useProviders } from '@/hooks/useProviders';

const statusConfig: Record<ProviderStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'status-active' },
  pending: { label: 'Pending', className: 'status-pending' },
  suspended: { label: 'Suspended', className: 'status-suspended' },
  rejected: { label: 'Rejected', className: 'status-suspended' },
  offline: { label: 'Offline', className: 'bg-gray-100 text-gray-700' },
  busy: { label: 'Busy', className: 'bg-amber-100 text-amber-700' },
  available: { label: 'Available', className: 'status-active' },
};

export default function ProviderList() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  // Action Modal State (Suspend or Flag)
  const [actionTarget, setActionTarget] = useState<{
    provider: Provider;
    action: 'suspend' | 'flag';
  } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);

  const {
    providers,
    stats,
    isLoading,
    isLiveConnected,
    refetch,
    updateStatus,
  } = useProviders({ search, status: statusFilter });

  const handleOpenActionModal = (provider: Provider, action: 'suspend' | 'flag') => {
    setActionTarget({ provider, action });
    setActionReason(
      action === 'suspend'
        ? 'Verification failure or operational misconduct'
        : 'Service quality complaints under review'
    );
  };

  const handleConfirmAction = async () => {
    if (!actionTarget) return;
    setIsSubmittingAction(true);
    try {
      await updateStatus(actionTarget.provider.id, actionTarget.action, actionReason);
      setActionTarget(null);
      setActionReason('');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleQuickReactivate = async (provider: Provider) => {
    await updateStatus(provider.id, 'reactivate');
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">Service Providers</h1>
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
            {stats.total.toLocaleString()} total registered automotive service providers
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="btn-secondary"
            title="Refresh providers data"
          >
            <RotateCw className={cn('w-4 h-4', isLoading && 'animate-spin text-primary')} />
            Refresh
          </button>
          <button className="btn-primary">
            <Plus className="w-4 h-4" /> Add Provider
          </button>
        </div>
      </div>

      {/* Stats Summary Badges */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', count: stats.total, filterKey: 'all', bg: 'bg-white border-border' },
          { label: 'Verified', count: stats.verified, filterKey: 'verified', bg: 'bg-green-50 border-green-200', color: 'text-green-700' },
          { label: 'Pending', count: stats.pending, filterKey: 'pending', bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' },
          { label: 'Suspended', count: stats.suspended, filterKey: 'suspended', bg: 'bg-red-50 border-red-200', color: 'text-red-700' },
          { label: 'Online Now', count: stats.online, filterKey: 'online', bg: 'bg-blue-50 border-blue-200', color: 'text-blue-700' },
        ].map((s) => (
          <div
            key={s.label}
            onClick={() => setStatusFilter(s.filterKey)}
            className={cn(
              'rounded-xl p-4 border transition-all cursor-pointer hover:shadow-sm',
              s.bg,
              statusFilter === s.filterKey && 'ring-2 ring-primary ring-offset-1'
            )}
          >
            <div className={cn('text-2xl font-bold tabular-nums', s.color ?? 'text-foreground')}>
              {s.count.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">{s.label} Providers</div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search providers by name, business, phone..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[150px]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header flex items-center justify-between">
          <div className="section-card-title">
            Providers ({providers.length}
            {stats.total > providers.length && ` of ${stats.total}`})
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-muted/60">
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[200px]">
                  Provider
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[90px]">
                  Status
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[110px]">
                  Verification
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[170px]">
                  Specialties
                </th>
                <th className="text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[80px]">
                  Completed Jobs
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[75px]">
                  Rating
                </th>
                <th className="text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[60px]">
                  Online
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[100px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`skel-${i}`} className="animate-pulse">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted" />
                        <div className="space-y-1.5">
                          <div className="w-32 h-3.5 bg-muted rounded" />
                          <div className="w-24 h-2.5 bg-muted rounded" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><div className="w-16 h-5 bg-muted rounded-full" /></td>
                    <td className="px-4 py-3"><div className="w-20 h-5 bg-muted rounded-full" /></td>
                    <td className="px-4 py-3"><div className="w-28 h-5 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="w-12 h-4 bg-muted rounded ml-auto" /></td>
                    <td className="px-4 py-3"><div className="w-10 h-4 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="w-3 h-3 bg-muted rounded-full mx-auto" /></td>
                    <td className="px-4 py-3"><div className="w-16 h-6 bg-muted rounded" /></td>
                  </tr>
                ))
              ) : providers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-muted-foreground">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="font-medium">No providers match your search</p>
                    <p className="text-xs mt-1">Try adjusting your filters or search term</p>
                  </td>
                </tr>
              ) : (
                providers.map((provider) => {
                  const statusInfo = statusConfig[provider.status] || {
                    label: provider.status,
                    className: 'status-active',
                  };

                  return (
                    <tr
                      key={provider.id}
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => navigate(`/providers/${provider.id}`)}
                    >
                      {/* Provider */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: 'hsl(var(--primary))' }}
                          >
                            {(provider.businessName || provider.name)?.charAt(0)?.toUpperCase() || 'P'}
                          </div>
                          <div>
                            <div className="font-semibold text-sm text-foreground">
                              {provider.businessName || provider.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {provider.phone} {provider.email ? `• ${provider.email}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <span className={cn('status-badge', statusInfo.className)}>
                          {statusInfo.label}
                        </span>
                      </td>

                      {/* Verification */}
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'status-badge',
                            provider.verificationStatus === 'verified' && 'status-verified',
                            provider.verificationStatus === 'pending' && 'status-pending',
                            provider.verificationStatus === 'suspended' && 'status-suspended',
                            provider.verificationStatus === 'under_review' && 'bg-purple-100 text-purple-700',
                            provider.verificationStatus === 'rejected' && 'status-suspended'
                          )}
                        >
                          {provider.verificationStatus?.replace('_', ' ') || 'pending'}
                        </span>
                      </td>

                      {/* Specialties */}
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {provider.specialties?.slice(0, 2).map((s, idx) => (
                            <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {s}
                            </span>
                          ))}
                          {(provider.specialties?.length ?? 0) > 2 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              +{provider.specialties.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Jobs */}
                      <td className="px-4 py-3 text-right">
                        <div className="text-sm font-semibold text-foreground tabular-nums">
                          {provider.completedJobs.toLocaleString()}
                        </div>
                      </td>

                      {/* Rating */}
                      <td className="px-4 py-3">
                        {provider.rating > 0 ? (
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
                            <span className="text-sm font-semibold tabular-nums">{provider.rating.toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">N/A</span>
                        )}
                      </td>

                      {/* Online indicator */}
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center">
                          <span
                            className={cn(
                              'w-2.5 h-2.5 rounded-full',
                              provider.isOnline
                                ? 'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]'
                                : 'bg-gray-300'
                            )}
                          />
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1.5 rounded-md hover:bg-muted transition-colors"
                            title="View profile"
                            onClick={() => navigate(`/providers/${provider.id}`)}
                          >
                            <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>

                          {provider.status !== 'active' ? (
                            <button
                              className="p-1.5 rounded-md hover:bg-green-50 transition-colors"
                              title="Reactivate provider"
                              onClick={() => handleQuickReactivate(provider)}
                            >
                              <UserCheck className="w-3.5 h-3.5 text-green-600" />
                            </button>
                          ) : (
                            <>
                              <button
                                className="p-1.5 rounded-md hover:bg-red-50 transition-colors"
                                title="Suspend provider"
                                onClick={() => handleOpenActionModal(provider, 'suspend')}
                              >
                                <UserX className="w-3.5 h-3.5 text-red-600" />
                              </button>
                              <button
                                className="p-1.5 rounded-md hover:bg-orange-50 transition-colors"
                                title="Flag provider"
                                onClick={() => handleOpenActionModal(provider, 'flag')}
                              >
                                <Flag className="w-3.5 h-3.5 text-orange-500" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Dialog (Suspend or Flag) */}
      {actionTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                {actionTarget.action === 'suspend' ? (
                  <>
                    <UserX className="w-5 h-5 text-destructive" />
                    Suspend Provider Account
                  </>
                ) : (
                  <>
                    <Flag className="w-5 h-5 text-orange-500" />
                    Flag Provider Account
                  </>
                )}
              </h3>
              <button
                onClick={() => setActionTarget(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-sm text-muted-foreground">
                You are about to {actionTarget.action}{' '}
                <span className="font-semibold text-foreground">
                  {actionTarget.provider.businessName || actionTarget.provider.name}
                </span>.
              </p>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Reason for {actionTarget.action}
                </label>
                <textarea
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="Provide an internal reason..."
                  rows={3}
                  className="input-field resize-none text-sm w-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button
                onClick={() => setActionTarget(null)}
                disabled={isSubmittingAction}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={isSubmittingAction || !actionReason.trim()}
                className={actionTarget.action === 'suspend' ? 'btn-danger' : 'btn-primary'}
              >
                {isSubmittingAction ? 'Processing...' : `Confirm ${actionTarget.action}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
