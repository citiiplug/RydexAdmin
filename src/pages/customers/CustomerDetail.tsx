import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  Calendar,
  Shield,
  Car,
  FileText,
  Star,
  MessageSquare,
  Ban,
  CheckCircle,
  RotateCw,
  Radio,
  AlertCircle,
  X,
  Flag,
} from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn, formatDate, formatCurrency } from '@/lib/utils';
import { useCustomerDetail } from '@/hooks/useCustomers';
import { toast } from 'sonner';

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    customer,
    isLoading,
    isLiveConnected,
    refetch,
    updateStatus,
  } = useCustomerDetail(id);

  // Status Action Modal
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'suspend' | 'flag'>('suspend');
  const [actionReason, setActionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Internal Notes State (Persisted locally in localStorage per customer)
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem(`customer_notes_${id}`) || '';
  });

  const handleSaveNotes = () => {
    if (id) {
      localStorage.setItem(`customer_notes_${id}`, notes);
      toast.success('Internal note saved.');
    }
  };

  const handleOpenActionModal = (action: 'suspend' | 'flag') => {
    setActionType(action);
    setActionReason(
      action === 'suspend'
        ? 'Account suspended by admin'
        : 'Account flagged for operational review'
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

  if (!customer) {
    return (
      <AdminLayout>
        <div className="py-16 text-center max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Customer Not Found</h2>
          <p className="text-sm text-muted-foreground mb-6">
            We couldn't locate customer records for ID: <span className="font-mono">{id}</span>
          </p>
          <button onClick={() => navigate('/customers')} className="btn-primary">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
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
  }[customer.status] ?? 'bg-gray-100 text-gray-700';

  const customerRequests = customer.serviceHistory || [];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/customers')}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          title="Back to Customers list"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="page-title">{customer.name}</h1>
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
          </div>
          <p className="page-subtitle font-mono text-xs text-muted-foreground">
            Customer ID: {customer.id}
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

          {customer.status === 'active' ? (
            <>
              <button
                onClick={() => handleOpenActionModal('flag')}
                className="btn-secondary text-orange-600 hover:text-orange-700"
              >
                <Flag className="w-4 h-4" /> Flag
              </button>
              <button
                onClick={() => handleOpenActionModal('suspend')}
                className="btn-danger"
              >
                <Ban className="w-4 h-4" /> Suspend Account
              </button>
            </>
          ) : (
            <button onClick={handleQuickReactivate} className="btn-primary">
              <CheckCircle className="w-4 h-4" /> Reactivate Account
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="section-card p-6">
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {customer.name?.charAt(0)?.toUpperCase() || 'C'}
            </div>
            <div>
              <h2 className="text-lg font-bold">{customer.name}</h2>
              <span className={cn('status-badge mt-1', statusColor)}>{customer.status}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="truncate">{customer.email || 'No email provided'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span>{customer.phone || 'No phone provided'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span>Joined {formatDate(customer.registeredAt)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span
                className={cn(
                  'status-badge',
                  customer.verificationStatus === 'verified' ? 'status-verified' : 'status-pending'
                )}
              >
                {customer.verificationStatus?.replace('_', ' ') || 'verified'}
              </span>
            </div>
          </div>

          {customer.statusReason && (
            <div className="mt-4 p-3 bg-muted/60 rounded-lg text-xs">
              <span className="font-semibold text-foreground">Status Reason: </span>
              <span className="text-muted-foreground">{customer.statusReason}</span>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{customer.totalJobs ?? 0}</div>
              <div className="text-xs text-muted-foreground">Total Jobs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{formatCurrency(customer.totalSpent ?? 0)}</div>
              <div className="text-xs text-muted-foreground">Total Spent</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                {customer.rating > 0 ? customer.rating.toFixed(1) : 'N/A'}
              </div>
              <div className="text-xs text-muted-foreground">Rating</div>
            </div>
            <div className="text-center">
              <div
                className={cn(
                  'text-2xl font-bold',
                  (customer.disputes ?? 0) > 0 && 'text-destructive'
                )}
              >
                {customer.disputes ?? 0}
              </div>
              <div className="text-xs text-muted-foreground">Disputes</div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <button
              onClick={() => {
                if (customer.email) window.location.href = `mailto:${customer.email}`;
              }}
              className="w-full btn-secondary justify-center"
            >
              <MessageSquare className="w-4 h-4" /> Contact Customer
            </button>
          </div>
        </div>

        {/* Right Panel: Vehicles & Service History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Vehicles */}
          <div className="section-card">
            <div className="section-card-header flex items-center justify-between">
              <div className="section-card-title flex items-center gap-2">
                <Car className="w-4 h-4 text-primary" /> Registered Vehicles (
                {customer.vehicles?.length ?? 0})
              </div>
            </div>
            <div className="p-4">
              {customer.vehicles && customer.vehicles.length > 0 ? (
                customer.vehicles.map((v, i) => (
                  <div
                    key={v.id || i}
                    className="flex items-center justify-between py-3 border-b border-border last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Car className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm">
                          {v.year} {v.make} {v.model}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Plate: <span className="font-mono font-medium">{v.registration}</span> • Color:{' '}
                          {v.color || 'Unspecified'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-muted-foreground py-6">
                  No vehicles registered by this customer.
                </p>
              )}
            </div>
          </div>

          {/* Service History */}
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-card-title flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Service History (
                {customerRequests.length})
              </div>
            </div>
            <div className="overflow-x-auto">
              {customerRequests.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Date</th>
                      <th>Problem</th>
                      <th>Provider</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerRequests.map((req) => (
                      <tr key={req.id}>
                        <td className="font-mono text-xs font-semibold text-primary">
                          {req.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td className="text-xs text-muted-foreground">
                          {formatDate(req.createdAt)}
                        </td>
                        <td className="text-xs max-w-[200px] truncate" title={req.problem}>
                          {req.problem}
                        </td>
                        <td className="text-sm">
                          {req.providerName ?? (
                            <span className="text-muted-foreground italic">Unassigned</span>
                          )}
                        </td>
                        <td className="text-sm font-medium">
                          {req.amount != null ? `₦${req.amount.toLocaleString()}` : '-'}
                        </td>
                        <td>
                          <span
                            className={cn(
                              'status-badge',
                              req.status === 'completed' || req.status === 'service-completed'
                                ? 'status-completed'
                                : req.status === 'cancelled'
                                ? 'status-cancelled'
                                : req.status === 'disputed'
                                ? 'status-disputed'
                                : 'status-pending'
                            )}
                          >
                            {req.status?.replace(/-/g, ' ').replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No service history found for this customer.
                </div>
              )}
            </div>
          </div>

          {/* Internal Notes */}
          <div className="section-card p-6">
            <div className="section-card-title mb-4">Internal Notes</div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field resize-none h-24 text-sm w-full"
              placeholder="Add an internal note about this customer (not visible to customer)..."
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
                    Suspend Customer Account
                  </>
                ) : (
                  <>
                    <Flag className="w-5 h-5 text-orange-500" />
                    Flag Customer Account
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
                <span className="font-semibold text-foreground">{customer.name}</span>.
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
