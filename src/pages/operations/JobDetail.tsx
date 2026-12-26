import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Car,
  User,
  Wrench,
  DollarSign,
  Star,
  AlertTriangle,
  Clock,
  CheckCircle,
  RotateCw,
  Radio,
  X,
  AlertCircle,
} from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { formatDateTime, formatCurrency, cn, formatStatusLabel } from '@/lib/utils';
import { REQUEST_STATUS_CONFIG, SERVICE_TYPE_CONFIG, PAYMENT_STATUS_CONFIG } from '@/lib/constants';
import { useServiceRequestDetail } from '@/hooks/useServiceRequests';
import { useProviders } from '@/hooks/useProviders';

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    request: job,
    isLoading,
    isLiveConnected,
    error,
    refetch,
    assignProvider,
    cancelRequest,
  } = useServiceRequestDetail(id);

  // Modal states for admin operations
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState('');
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

  // Fetch available providers for assignment modal
  const { providers: availableProviders, isLoading: isLoadingProviders } = useProviders({
    status: 'active',
    limit: 50,
  });

  const handleConfirmAssignment = async () => {
    if (!selectedProviderId) return;
    setIsSubmittingAssign(true);
    try {
      const action = job?.providerId ? 'reassign' : 'assign';
      const success = await assignProvider(selectedProviderId, action);
      if (success) {
        setIsAssignModalOpen(false);
        setSelectedProviderId('');
      }
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelReason.trim()) return;
    setIsSubmittingCancel(true);
    try {
      const success = await cancelRequest(cancelReason);
      if (success) {
        setIsCancelModalOpen(false);
        setCancelReason('');
      }
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center gap-3 mb-6 animate-pulse">
          <div className="w-9 h-9 rounded-lg bg-muted" />
          <div className="space-y-2">
            <div className="h-6 w-48 bg-muted rounded" />
            <div className="h-4 w-32 bg-muted rounded" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-40 bg-muted rounded-xl" />
            <div className="h-48 bg-muted rounded-xl" />
            <div className="h-56 bg-muted rounded-xl" />
          </div>
          <div className="space-y-4">
            <div className="h-48 bg-muted rounded-xl" />
            <div className="h-48 bg-muted rounded-xl" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !job) {
    return (
      <AdminLayout>
        <div className="p-8 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold mb-2">Service Request Not Found</h2>
          <p className="text-sm text-muted-foreground mb-6">
            {error || 'The requested service request could not be located in the database.'}
          </p>
          <button onClick={() => navigate('/requests')} className="btn-primary">
            <ArrowLeft className="w-4 h-4" /> Back to Requests
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/requests')}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            title="Back to Service Requests"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold font-mono text-primary" title={job.id}>
                {job.id.length > 12 ? `${job.id.slice(0, 13)}...` : job.id}
              </h1>
              <span className={cn('status-badge', REQUEST_STATUS_CONFIG[job.status]?.className ?? 'bg-gray-100 text-gray-700')}>
                {REQUEST_STATUS_CONFIG[job.status]?.label ?? formatStatusLabel(job.status)}
              </span>
              {job.status === 'disputed' && (
                <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                  <AlertTriangle className="w-3 h-3" /> DISPUTE ACTIVE
                </span>
              )}
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
                  isLiveConnected
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                )}
              >
                <Radio className={cn('w-3 h-3', isLiveConnected && 'animate-pulse text-emerald-600')} />
                {isLiveConnected ? 'Live Supabase' : 'Offline'}
              </span>
            </div>
            <p className="page-subtitle mt-0.5">
              Created {formatDateTime(job.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="btn-secondary"
            title="Refresh request detail"
          >
            <RotateCw className="w-4 h-4" /> Refresh
          </button>
          {!['completed', 'cancelled'].includes(job.status) && (
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="btn-primary"
            >
              <Wrench className="w-4 h-4" />
              {job.providerId ? 'Reassign Provider' : 'Assign Provider'}
            </button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols on large screen) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Customer & Provider Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Card */}
            <div className="section-card p-5">
              <div className="flex items-center gap-2 mb-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <User className="w-4 h-4 text-primary" /> Customer
              </div>
              <div className="font-bold text-lg text-foreground">{job.customerName}</div>
              <div className="text-xs font-mono text-muted-foreground truncate" title={job.customerId}>
                {job.customerId}
              </div>

              <div className="space-y-1.5 mt-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                  <a href={`tel:${job.customerPhone}`} className="hover:text-primary transition-colors">
                    {job.customerPhone || 'N/A'}
                  </a>
                </div>
                {job.customerEmail && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{job.customerEmail}</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => navigate(`/customers?search=${encodeURIComponent(job.customerName)}`)}
                className="btn-secondary w-full mt-4 text-xs justify-center"
              >
                View Customer Profile
              </button>
            </div>

            {/* Provider Card */}
            <div className="section-card p-5">
              <div className="flex items-center gap-2 mb-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <Wrench className="w-4 h-4 text-primary" /> Service Provider
              </div>

              {job.providerName ? (
                <>
                  <div className="font-bold text-lg text-foreground">{job.providerName}</div>
                  <div className="text-xs font-mono text-muted-foreground truncate" title={job.providerId}>
                    {job.providerId || 'Provider ID'}
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <span className="status-badge status-verified text-xs">Verified</span>
                    {job.providerRating != null && (
                      <div className="flex items-center gap-1 ml-1 text-sm font-semibold">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{job.providerRating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                    <a href={`tel:${job.providerPhone}`} className="hover:text-primary transition-colors">
                      {job.providerPhone || 'N/A'}
                    </a>
                  </div>

                  <button
                    onClick={() => navigate(`/providers?search=${encodeURIComponent(job.providerName || '')}`)}
                    className="btn-secondary w-full mt-4 text-xs justify-center"
                  >
                    View Provider Profile
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center py-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-2">
                    <Wrench className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No provider assigned yet</p>
                  <button
                    onClick={() => setIsAssignModalOpen(true)}
                    className="btn-primary mt-3 text-xs"
                  >
                    Manually Assign Provider
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle & Problem Card */}
          <div className="section-card p-5">
            <div className="flex items-center gap-2 mb-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
              <Car className="w-4 h-4 text-primary" /> Vehicle & Problem Details
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Vehicle Information</div>
                <div className="font-semibold text-sm">
                  {job.vehicleInfo || (job.vehicle ? `${job.vehicle.year ?? ''} ${job.vehicle.make} ${job.vehicle.model} (${job.vehicle.plateNumber})` : 'Vehicle Unspecified')}
                </div>
                {job.vehicle?.color && (
                  <div className="text-xs text-muted-foreground mt-0.5">Color: {job.vehicle.color}</div>
                )}
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-1">Service Type</div>
                <span
                  className={cn(
                    'status-badge',
                    SERVICE_TYPE_CONFIG[job.serviceType]?.className ?? 'bg-amber-100 text-amber-700'
                  )}
                >
                  {SERVICE_TYPE_CONFIG[job.serviceType]?.label ?? formatStatusLabel(job.serviceType)}
                </span>
              </div>

              <div className="col-span-1 md:col-span-2">
                <div className="text-xs text-muted-foreground mb-1">Customer Problem Description</div>
                <div className="text-sm bg-muted/40 p-3.5 rounded-lg border border-border">
                  {job.problem}
                </div>
              </div>

              {job.completionNotes && (
                <div className="col-span-1 md:col-span-2">
                  <div className="text-xs text-muted-foreground mb-1 font-semibold text-emerald-700">
                    Provider Completion Notes
                  </div>
                  <div className="text-sm bg-emerald-50/60 p-3 rounded-lg border border-emerald-200 text-emerald-950">
                    {job.completionNotes}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location Card */}
          <div className="section-card p-5">
            <div className="flex items-center gap-2 mb-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-primary" /> Service Location
            </div>
            <div className="flex items-start gap-2 mb-3">
              <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-sm font-medium">{job.location}</span>
                {job.landmark && (
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Landmark: {job.landmark}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-muted/30 border border-border flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span>
                  Coordinates: {job.latitude ?? 6.5244}° N, {job.longitude ?? 3.3792}° E
                </span>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${job.latitude ?? 6.5244},${job.longitude ?? 3.3792}`}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline font-medium"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>

          {/* Job Timeline */}
          <div className="section-card p-5">
            <div className="section-card-title mb-4">Job Timeline</div>
            <div className="space-y-4">
              {job.timeline && job.timeline.length > 0 ? (
                job.timeline.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 bg-blue-100 text-blue-600">
                      {item.eventType === 'completed' ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : item.eventType === 'cancelled' ? (
                        <X className="w-4 h-4 text-red-600" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{item.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDateTime(item.createdAt)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground italic">
                  No timeline events recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 col on large screen) */}
        <div className="space-y-5">
          {/* Payment Summary */}
          <div className="section-card p-5">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
              <DollarSign className="w-4 h-4 text-primary" /> Payment Summary
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service Amount</span>
                <span className="font-semibold">
                  {job.amount ? formatCurrency(job.amount) : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform Fee (10%)</span>
                <span>{job.amount ? formatCurrency(Math.round(job.amount * 0.1)) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Provider Payout</span>
                <span>{job.amount ? formatCurrency(Math.round(job.amount * 0.9)) : '—'}</span>
              </div>
              <div className="border-t border-border pt-2 mt-2 flex justify-between font-bold">
                <span>Customer Total</span>
                <span className="text-primary font-mono text-base">
                  {job.amount ? formatCurrency(job.amount) : '—'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Escrow Status</span>
              <span className={cn('status-badge text-xs', PAYMENT_STATUS_CONFIG[job.paymentStatus ?? 'pending']?.className ?? 'bg-gray-100 text-gray-600')}>
                {PAYMENT_STATUS_CONFIG[job.paymentStatus ?? 'pending']?.label ?? formatStatusLabel(job.paymentStatus ?? 'pending')}
              </span>
            </div>
          </div>

          {/* Customer Rating Card */}
          {job.rating !== undefined && (
            <div className="section-card p-5">
              <div className="section-card-title mb-3">Customer Rating & Feedback</div>
              <div className="flex items-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      'w-5 h-5',
                      star <= (job.rating ?? 0)
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-muted-foreground/30'
                    )}
                  />
                ))}
                <span className="text-xl font-bold ml-2">{job.rating}/5</span>
              </div>
              {job.reviewText && (
                <p className="text-xs text-muted-foreground italic bg-muted/40 p-3 rounded-lg border border-border">
                  "{job.reviewText}"
                </p>
              )}
            </div>
          )}

          {/* Admin Actions Panel */}
          <div className="section-card p-5">
            <div className="section-card-title mb-3">Admin Actions</div>
            <div className="space-y-2">
              {!['completed', 'cancelled'].includes(job.status) && (
                <button
                  onClick={() => setIsAssignModalOpen(true)}
                  className="w-full btn-secondary justify-center text-xs"
                >
                  <Wrench className="w-4 h-4" />
                  {job.providerId ? 'Reassign Provider' : 'Assign Provider'}
                </button>
              )}

              {job.customerPhone && (
                <a
                  href={`tel:${job.customerPhone}`}
                  className="w-full btn-secondary justify-center text-xs inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" /> Contact Customer
                </a>
              )}

              {job.providerPhone && (
                <a
                  href={`tel:${job.providerPhone}`}
                  className="w-full btn-secondary justify-center text-xs inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" /> Contact Provider
                </a>
              )}

              {!['completed', 'cancelled'].includes(job.status) && (
                <button
                  onClick={() => setIsCancelModalOpen(true)}
                  className="w-full btn-danger justify-center text-xs mt-2"
                >
                  Cancel Request
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Assign / Reassign Provider */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">
                {job.providerId ? 'Reassign Provider' : 'Assign Provider'}
              </h3>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Select an active verified service provider to assign to service request{' '}
              <span className="font-mono font-bold text-foreground">{job.id}</span>.
            </p>

            <div className="space-y-3 mb-6">
              <label className="text-xs font-semibold text-foreground">Select Provider</label>
              {isLoadingProviders ? (
                <div className="text-xs text-muted-foreground">Loading active providers...</div>
              ) : (
                <select
                  value={selectedProviderId}
                  onChange={(e) => setSelectedProviderId(e.target.value)}
                  className="input-field w-full"
                >
                  <option value="">-- Choose a provider --</option>
                  {availableProviders
                    .filter((p) => p.id !== job.providerId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.businessName || p.name} ({p.phone}) — Rating: {p.rating}
                      </option>
                    ))}
                </select>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="btn-secondary text-xs"
                disabled={isSubmittingAssign}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssignment}
                disabled={!selectedProviderId || isSubmittingAssign}
                className="btn-primary text-xs"
              >
                {isSubmittingAssign ? 'Assigning...' : 'Confirm Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Cancel Request */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-red-600">Cancel Service Request</h3>
              <button
                onClick={() => setIsCancelModalOpen(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Cancelling request <span className="font-mono font-bold text-foreground">{job.id}</span>{' '}
              will release any held escrow, notify the customer and provider, and write to the audit
              log.
            </p>

            <div className="space-y-2 mb-6">
              <label className="text-xs font-semibold text-foreground">Cancellation Reason</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Reason for cancellation (e.g. customer requested, no provider available)..."
                rows={3}
                className="input-field w-full"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="btn-secondary text-xs"
                disabled={isSubmittingCancel}
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={!cancelReason.trim() || isSubmittingCancel}
                className="btn-danger text-xs"
              >
                {isSubmittingCancel ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
