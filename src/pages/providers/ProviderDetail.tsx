import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Star,
  DollarSign,
  Ban,
  CheckCircle,
  MessageSquare,
  Radio,
  RotateCw,
  FileText,
  AlertCircle,
  X,
  Flag,
  Calendar,
} from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import ProviderRegistrationDetails from '@/components/features/ProviderRegistrationDetails';
import { cn, formatDate, formatCurrency } from '@/lib/utils';
import { useProviderDetail } from '@/hooks/useProviders';
import { toast } from 'sonner';

export default function ProviderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    provider,
    isLoading,
    isLiveConnected,
    refetch,
    updateStatus,
  } = useProviderDetail(id);

  // Status Action Modal State
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'suspend' | 'flag'>('suspend');
  const [actionReason, setActionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Notes state
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem(`provider_notes_${id}`) || '';
  });

  const handleSaveNotes = () => {
    if (id) {
      localStorage.setItem(`provider_notes_${id}`, notes);
      toast.success('Internal note saved.');
    }
  };

  const handleOpenActionModal = (action: 'suspend' | 'flag') => {
    setActionType(action);
    setActionReason(
      action === 'suspend'
        ? 'Suspension due to operational misconduct or verification issues'
        : 'Flagged for quality audit'
    );
    setIsActionModalOpen(true);
  };

  const handleConfirmStatus = async () => {
    setIsSubmitting(true);
    try {
      await updateStatus(actionType, actionReason);
      setIsActionModalOpen(false);
      setActionReason('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickReactivate = async () => {
    await updateStatus('reactivate');
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center gap-3 mb-6 animate-pulse">
          <div className="w-10 h-10 rounded-lg bg-muted" />
          <div className="space-y-2">
            <div className="w-48 h-6 bg-muted rounded" />
            <div className="w-32 h-4 bg-muted rounded" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="section-card p-6 h-96 bg-muted/40" />
          <div className="lg:col-span-2 space-y-6">
            <div className="section-card p-6 h-48 bg-muted/40" />
            <div className="section-card p-6 h-72 bg-muted/40" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!provider) {
    return (
      <AdminLayout>
        <div className="py-16 text-center max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Provider Not Found</h2>
          <p className="text-sm text-muted-foreground mb-6">
            We couldn't locate provider records for ID: <span className="font-mono">{id}</span>
          </p>
          <button onClick={() => navigate('/providers')} className="btn-primary">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Providers
          </button>
        </div>
      </AdminLayout>
    );
  }

  const statusColor = {
    active: 'status-active',
    pending: 'status-pending',
    suspended: 'status-suspended',
    flagged: 'bg-orange-100 text-orange-700',
    rejected: 'status-suspended',
    offline: 'bg-gray-100 text-gray-700',
    busy: 'bg-amber-100 text-amber-700',
    available: 'status-active',
  }[provider.status] ?? 'bg-gray-100 text-gray-700';

  const providerJobs = provider.serviceHistory || [];
  const providerDocs = provider.documents || [];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/providers')}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          title="Back to Providers"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">{provider.businessName || provider.name}</h1>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
                isLiveConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              )}
            >
              <Radio className={cn('w-2.5 h-2.5', isLiveConnected && 'animate-pulse text-emerald-600')} />
              {isLiveConnected ? 'Live Supabase' : 'Offline Preview'}
            </span>
            {provider.verificationStatus === 'verified' && (
              <span className="flex items-center gap-1 status-badge status-verified">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Provider
              </span>
            )}
          </div>
          <p className="page-subtitle">
            {provider.name && provider.name !== provider.businessName ? `${provider.name} • ` : ''}
            <span className="font-mono text-xs">ID: {provider.id}</span>
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="p-2 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground"
            title="Refresh details"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {provider.isActive !== false && !provider.isFlagged ? (
            <>
              <button
                onClick={() => handleOpenActionModal('flag')}
                className="btn-secondary text-orange-600 hover:text-orange-700"
              >
                <Flag className="w-4 h-4" /> Flag
              </button>
              <button onClick={() => handleOpenActionModal('suspend')} className="btn-danger">
                <Ban className="w-4 h-4" /> Suspend
              </button>
            </>
          ) : (
            <button onClick={handleQuickReactivate} className="btn-primary">
              <CheckCircle className="w-4 h-4" /> Reactivate
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card & Performance */}
        <div className="space-y-4">
          <div className="section-card p-6">
            <div className="flex items-center gap-4 mb-5">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
                style={{ background: 'hsl(var(--primary))' }}
              >
                {(provider.businessName || provider.name)?.charAt(0)?.toUpperCase() || 'P'}
              </div>
              <div>
                <h2 className="text-lg font-bold">{provider.businessName || provider.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn('status-badge', provider.isFlagged ? 'bg-orange-100 text-orange-700' : statusColor)}>
                    {provider.isFlagged ? 'flagged' : provider.status}
                  </span>
                  <span className={cn('status-badge', provider.isFlagged || provider.isActive === false ? 'status-suspended' : 'status-active')}>
                    {provider.isFlagged ? 'Account Flagged' : provider.isActive === false ? 'Account Suspended' : 'Account Active'}
                  </span>
                  <div className="flex items-center gap-1">
                    <div
                      className={cn(
                        'w-2 h-2 rounded-full',
                        provider.isOnline ? 'bg-green-500' : 'bg-gray-400'
                      )}
                    />
                    <span className="text-xs text-muted-foreground">
                      {provider.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2 text-foreground">
                <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{provider.email || 'No email registered'}</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span>{provider.phone || 'No phone registered'}</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span>{provider.location || 'Lagos, Nigeria'}</span>
              </div>
              {provider.experienceYears != null && provider.experienceYears > 0 && (
                <div className="flex items-center gap-2 text-foreground text-xs text-muted-foreground">
                  <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span>
                    {String(provider.experienceYears) === '35'
                      ? '3–5'
                      : String(provider.experienceYears) === '12'
                      ? '1–2'
                      : String(provider.experienceYears) === '610'
                      ? '6–10'
                      : provider.experienceYears}{' '}
                    years experience
                  </span>
                </div>
              )}
            </div>

            <ProviderRegistrationDetails provider={provider} />

            {provider.bio && (
              <p className="mt-4 p-3 bg-muted/40 rounded-lg text-xs text-muted-foreground leading-relaxed">
                {provider.bio}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-1">
              {provider.specialties?.map((s) => (
                <span
                  key={s}
                  className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 pt-4 border-t border-border">
              <div className="text-center">
                <div className="text-xl font-bold text-primary">{provider.completedJobs}</div>
                <div className="text-[11px] text-muted-foreground">Completed Jobs</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="text-xl font-bold">
                    {provider.rating > 0 ? provider.rating.toFixed(1) : 'N/A'}
                  </span>
                </div>
                <div className="text-[11px] text-muted-foreground">Rating</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{formatCurrency(provider.totalEarnings || 0)}</div>
                <div className="text-[11px] text-muted-foreground">Earnings</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{provider.acceptanceRate}%</div>
                <div className="text-[11px] text-muted-foreground">Acceptance</div>
              </div>
            </div>

            <button
              onClick={() => {
                if (provider.email) window.location.href = `mailto:${provider.email}`;
              }}
              className="w-full btn-secondary justify-center mt-5"
            >
              <MessageSquare className="w-4 h-4" /> Contact Provider
            </button>
          </div>

          {/* Verification Documents */}
          <div className="section-card p-5">
            <div className="section-card-title mb-3 flex items-center justify-between">
              <span>Verification Documents</span>
              <span className="text-xs text-muted-foreground">({providerDocs.length})</span>
            </div>
            {providerDocs.length > 0 ? (
              <div className="space-y-2">
                {providerDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40 border border-border text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <div>
                        <div className="font-semibold capitalize">{doc.docType.replace(/_/g, ' ')}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {formatDate(doc.createdAt)}
                        </div>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'status-badge text-[10px]',
                        doc.status === 'approved' && 'status-verified',
                        doc.status === 'pending' && 'status-pending',
                        doc.status === 'rejected' && 'status-suspended'
                      )}
                    >
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-4">
                No verification documents submitted yet.
              </p>
            )}
          </div>
        </div>

        {/* Right Panel: Job History & Internal Notes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="section-card">
            <div className="section-card-header flex items-center justify-between">
              <div className="section-card-title">Job History ({providerJobs.length})</div>
            </div>
            {providerJobs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Date</th>
                      <th>Problem</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {providerJobs.map((job) => (
                      <tr
                        key={job.id}
                        className="cursor-pointer hover:bg-muted/40"
                        onClick={() => navigate(`/jobs/${job.id}`)}
                      >
                        <td className="font-mono text-xs font-bold text-primary">
                          {job.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td className="text-xs text-muted-foreground">
                          {formatDate(job.createdAt)}
                        </td>
                        <td className="text-xs max-w-[180px] truncate" title={job.problem}>
                          {job.problem}
                        </td>
                        <td className="text-sm font-medium">
                          {job.amount ? `₦${job.amount.toLocaleString()}` : '—'}
                        </td>
                        <td>
                          <span
                            className={cn(
                              'status-badge',
                              job.status === 'completed' || job.status === 'service-completed'
                                ? 'status-completed'
                                : job.status === 'in_progress'
                                ? 'bg-orange-100 text-orange-700'
                                : job.status === 'disputed'
                                ? 'status-disputed'
                                : 'bg-gray-100 text-gray-600'
                            )}
                          >
                            {job.status?.replace(/-/g, ' ').replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td>
                          {job.rating ? (
                            <span className="flex items-center gap-1 text-sm">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              {job.rating}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No jobs recorded for this provider yet.
              </div>
            )}
          </div>

          {/* Internal Notes */}
          <div className="section-card p-5">
            <div className="section-card-title mb-3">Internal Notes</div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field resize-none h-24 text-sm w-full"
              placeholder="Add internal notes about this provider..."
            />
            <div className="flex justify-end mt-2">
              <button onClick={handleSaveNotes} className="btn-primary text-xs">
                Save Note
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Action Dialog (Suspend or Flag) */}
      {isActionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                {actionType === 'suspend' ? (
                  <>
                    <Ban className="w-5 h-5 text-destructive" />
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
                onClick={() => setIsActionModalOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-sm text-muted-foreground">
                You are about to {actionType}{' '}
                <span className="font-semibold text-foreground">
                  {provider.businessName || provider.name}
                </span>.
              </p>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Reason for {actionType}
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
                onClick={() => setIsActionModalOpen(false)}
                disabled={isSubmitting}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatus}
                disabled={isSubmitting || !actionReason.trim()}
                className={actionType === 'suspend' ? 'btn-danger' : 'btn-primary'}
              >
                {isSubmitting ? 'Processing...' : `Confirm ${actionType}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
