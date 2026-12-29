import { useState } from 'react';
import {
  ShieldCheck,
  ShieldX,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  RotateCw,
  Radio,
  Search,
  X,
  FileCheck,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn } from '@/lib/utils';
import { useVerificationQueue } from '@/hooks/useVerificationQueue';
import type { VerificationDocument, VerificationDecision } from '@/services/verificationService';

type QueueTab = 'pending' | 'under_review' | 'verified' | 'rejected' | 'requires_update';

export default function VerificationQueue() {
  const {
    queue,
    stats,
    activeTab,
    setActiveTab,
    selectedProvider,
    setSelectedProvider,
    isLoading,
    isLiveConnected,
    search,
    setSearch,
    refetch,
    decide,
  } = useVerificationQueue('pending');

  // Decision Modal State
  const [modalAction, setModalAction] = useState<VerificationDecision | null>(null);
  const [modalNotes, setModalNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Document Inspection Viewer State
  const [viewingDoc, setViewingDoc] = useState<VerificationDocument | null>(null);

  const tabs: { id: QueueTab; label: string; count: number; color: string }[] = [
    { id: 'pending', label: 'Pending', count: stats.pending, color: 'text-amber-700' },
    { id: 'under_review', label: 'Under Review', count: stats.under_review, color: 'text-purple-700' },
    { id: 'verified', label: 'Verified', count: stats.verified, color: 'text-green-700' },
    { id: 'rejected', label: 'Rejected', count: stats.rejected, color: 'text-red-700' },
    { id: 'requires_update', label: 'Needs Info', count: stats.requires_update, color: 'text-orange-700' },
  ];

  const handleOpenDecision = (decision: VerificationDecision) => {
    setModalAction(decision);
    setModalNotes(
      decision === 'reject'
        ? 'Application does not meet our verified technician criteria.'
        : decision === 'request_update'
        ? 'Please provide an updated and clear copy of your business CAC registration.'
        : ''
    );
  };

  const handleConfirmDecision = async () => {
    if (!selectedProvider || !modalAction) return;
    setIsSubmitting(true);
    try {
      const ok = await decide(selectedProvider.id, modalAction, modalNotes);
      if (ok) {
        setModalAction(null);
        setModalNotes('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">Provider Verification Centre</h1>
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
            Review and approve service provider credentials, business licenses, and ID documents
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="btn-secondary"
            title="Refresh verification queue"
          >
            <RotateCw className={cn('w-4 h-4', isLoading && 'animate-spin text-primary')} />
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex gap-2 mb-6 flex-wrap items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all border flex items-center gap-2',
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-card border-border text-muted-foreground hover:bg-muted'
              )}
            >
              {tab.label}
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded-full text-xs font-bold',
                  activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-muted',
                  activeTab !== tab.id && tab.color
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search provider, business, phone..."
            className="input-field pl-9 pr-8 text-xs py-1.5 w-full"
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
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Queue List */}
        <div className="section-card">
          <div className="section-card-header flex items-center justify-between">
            <div className="section-card-title">
              Queue ({queue.length})
            </div>
            <span className="text-xs text-muted-foreground">
              Oldest applicants first
            </span>
          </div>

          <div className="divide-y divide-border max-h-[640px] overflow-y-auto">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-4 space-y-2 animate-pulse">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-44 bg-muted rounded" />
                  <div className="h-3 w-28 bg-muted rounded" />
                </div>
              ))
            ) : queue.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                <FileCheck className="w-8 h-8 mx-auto mb-2 text-muted-foreground/60" />
                No provider applications in the <span className="font-semibold">{activeTab.replace('_', ' ')}</span> queue.
              </div>
            ) : (
              queue.map((provider) => (
                <div
                  key={provider.id}
                  className={cn(
                    'p-4 cursor-pointer hover:bg-muted/40 transition-colors',
                    selectedProvider?.id === provider.id && 'bg-primary/5 border-l-4 border-l-primary'
                  )}
                  onClick={() => setSelectedProvider(provider)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-sm text-foreground">{provider.businessName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{provider.name}</div>
                      <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-primary flex-shrink-0" />
                        <span className="truncate max-w-[150px]">{provider.location}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={cn(
                          'status-badge text-[10px]',
                          provider.verificationStatus === 'pending'
                            ? 'status-pending'
                            : provider.verificationStatus === 'under_review'
                            ? 'bg-purple-100 text-purple-700'
                            : provider.verificationStatus === 'verified'
                            ? 'status-verified'
                            : provider.verificationStatus === 'rejected'
                            ? 'status-suspended'
                            : 'bg-orange-100 text-orange-700'
                        )}
                      >
                        {provider.verificationStatus.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {provider.submittedAt}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Provider Application Inspection */}
        <div className="lg:col-span-2 space-y-5">
          {selectedProvider ? (
            <>
              {/* Header Card with Quick Decision Actions */}
              <div className="section-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold bg-primary shadow-md">
                      {(selectedProvider.businessName || selectedProvider.name).charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-foreground">{selectedProvider.businessName}</h2>
                        <span
                          className={cn(
                            'status-badge text-xs',
                            selectedProvider.verificationStatus === 'verified'
                              ? 'status-verified'
                              : selectedProvider.verificationStatus === 'under_review'
                              ? 'bg-purple-100 text-purple-700'
                              : 'status-pending'
                          )}
                        >
                          {selectedProvider.verificationStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-sm mt-0.5">Applicant: {selectedProvider.name}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {selectedProvider.specialties.map((s) => (
                          <span key={s} className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Primary Decisions */}
                  <div className="flex flex-wrap gap-2">
                    {selectedProvider.verificationStatus === 'pending' && (
                      <button
                        onClick={() => handleOpenDecision('start_review')}
                        className="btn-secondary text-xs"
                      >
                        <Clock className="w-4 h-4 text-purple-600" /> Start Review
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenDecision('approve')}
                      className="btn-primary bg-emerald-600 hover:bg-emerald-700 text-xs text-white"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve
                    </button>

                    <button
                      onClick={() => handleOpenDecision('reject')}
                      className="btn-danger text-xs"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{selectedProvider.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{selectedProvider.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{selectedProvider.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{selectedProvider.experience}</span>
                  </div>
                </div>
              </div>

              {/* Document Checklist Card */}
              <div className="section-card p-6">
                <div className="section-card-title mb-4 flex items-center justify-between">
                  <span>Document Verification Checklist</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {selectedProvider.documents.length} files attached
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { key: 'id', label: 'Government-Issued ID', desc: 'NIN, Drivers License, or International Passport' },
                    { key: 'cac', label: 'Business Registration (CAC)', desc: 'Certificate of Incorporation or Business Name' },
                    { key: 'cert', label: 'Trade Certification', desc: 'Automotive technical trade certificates' },
                    { key: 'bank', label: 'Proof of Address / Bank Info', desc: 'Utility bill or verified bank statement' },
                  ].map((reqDoc) => {
                    // Match attached document
                    const attached = selectedProvider.documents.find((d) => {
                      const dt = d.doc_type?.toLowerCase();
                      if (reqDoc.key === 'id') return ['id_card', 'id_document', 'drivers_license', 'id', 'passport', 'nin', 'govt_id', 'government_id', 'national_id'].includes(dt);
                      if (reqDoc.key === 'cac') return ['business_reg', 'cac', 'certificate_of_incorporation'].includes(dt);
                      if (reqDoc.key === 'cert') return ['certification', 'certificate', 'trade_cert'].includes(dt);
                      if (reqDoc.key === 'bank') return ['proof_of_address', 'bank', 'bank_statement', 'utility_bill'].includes(dt);
                      return false;
                    });

                    const isApproved = attached?.status === 'approved';
                    const isRejected = attached?.status === 'rejected';
                    const isProvided = !!attached;

                    return (
                      <div
                        key={reqDoc.key}
                        className={cn(
                          'rounded-lg p-4 border flex items-start gap-3 transition-colors',
                          isApproved
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : isRejected
                            ? 'bg-red-50/70 border-red-200'
                            : isProvided
                            ? 'bg-amber-50/60 border-amber-200'
                            : 'bg-muted/40 border-border opacity-70'
                        )}
                      >
                        {isApproved ? (
                          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        ) : isRejected ? (
                          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                        ) : isProvided ? (
                          <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-semibold text-foreground">{reqDoc.label}</div>
                            {isProvided && (
                              <span
                                className={cn(
                                  'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded',
                                  isApproved
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : isRejected
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-700'
                                )}
                              >
                                {attached.status}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">{reqDoc.desc}</div>

                          {isProvided ? (
                            <button
                              onClick={() => setViewingDoc(attached)}
                              className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-primary font-medium hover:underline"
                            >
                              <Eye className="w-3.5 h-3.5" /> Inspect Document File
                            </button>
                          ) : (
                            <span className="mt-2 inline-block text-[11px] text-muted-foreground italic">
                              Not uploaded yet
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons Panel */}
              <div className="section-card p-6">
                <div className="section-card-title mb-3">Verification Review Actions</div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleOpenDecision('approve')}
                    className="btn-primary bg-emerald-600 hover:bg-emerald-700 text-xs"
                  >
                    <ShieldCheck className="w-4 h-4" /> Approve Provider Account
                  </button>
                  <button
                    onClick={() => handleOpenDecision('reject')}
                    className="btn-danger text-xs"
                  >
                    <ShieldX className="w-4 h-4" /> Reject Application
                  </button>
                  <button
                    onClick={() => handleOpenDecision('request_update')}
                    className="btn-secondary text-xs"
                  >
                    <AlertCircle className="w-4 h-4 text-amber-600" /> Request Additional Info
                  </button>
                </div>

                {selectedProvider.verificationNotes && (
                  <div className="mt-4 p-3 rounded-lg bg-muted/40 border border-border text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Latest Verification Note: </span>
                    {selectedProvider.verificationNotes}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="section-card p-12 text-center text-muted-foreground">
              <FileText className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-sm font-medium">Select a provider application from the queue to inspect details.</p>
            </div>
          )}
        </div>
      </div>

      {/* Decision Confirmation Modal (Approve, Reject, Request Update) */}
      {modalAction && selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                {modalAction === 'approve' && <ShieldCheck className="w-5 h-5 text-emerald-600" />}
                {modalAction === 'reject' && <ShieldX className="w-5 h-5 text-red-600" />}
                {modalAction === 'request_update' && <AlertTriangle className="w-5 h-5 text-amber-600" />}
                {modalAction === 'start_review' && <Clock className="w-5 h-5 text-purple-600" />}
                {modalAction === 'approve'
                  ? 'Approve Provider Application'
                  : modalAction === 'reject'
                  ? 'Reject Application'
                  : modalAction === 'request_update'
                  ? 'Request Additional Documents'
                  : 'Start Review'}
              </h3>
              <button
                onClick={() => setModalAction(null)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4">
              Target provider: <span className="font-bold text-foreground">{selectedProvider.businessName}</span> (
              {selectedProvider.name}).
            </p>

            {(modalAction === 'reject' || modalAction === 'request_update' || modalAction === 'approve') && (
              <div className="space-y-2 mb-6">
                <label className="text-xs font-semibold text-foreground">
                  {modalAction === 'reject' ? 'Rejection Reason (Required)' : modalAction === 'request_update' ? 'Requirements / Missing Items (Required)' : 'Internal Review Note (Optional)'}
                </label>
                <textarea
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="Enter decision rationale or instructions for the provider..."
                  rows={3}
                  className="input-field w-full text-xs"
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAction(null)}
                className="btn-secondary text-xs"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecision}
                disabled={
                  isSubmitting ||
                  ((modalAction === 'reject' || modalAction === 'request_update') && !modalNotes.trim())
                }
                className={cn(
                  'btn-primary text-xs',
                  modalAction === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : modalAction === 'reject'
                    ? 'btn-danger'
                    : ''
                )}
              >
                {isSubmitting ? 'Submitting...' : 'Confirm Decision'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Inspector Modal */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-foreground capitalize">
                  {viewingDoc.doc_type.replace(/_/g, ' ')}
                </h3>
                <span className="text-xs text-muted-foreground font-mono">
                  File: {viewingDoc.storage_path}
                </span>
              </div>
              <button
                onClick={() => setViewingDoc(null)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Preview Box */}
            <div className="h-60 rounded-lg bg-muted/30 border-2 border-dashed border-border flex flex-col items-center justify-center p-6 text-center mb-4">
              <FileCheck className="w-12 h-12 text-primary/70 mb-2" />
              <div className="font-semibold text-sm capitalize">{viewingDoc.doc_type.replace(/_/g, ' ')} Document</div>
              <div className="text-xs text-muted-foreground mt-1 max-w-xs truncate font-mono">
                {viewingDoc.storage_path}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="status-badge text-[10px] bg-muted">
                  Status: {viewingDoc.status}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Uploaded: {viewingDoc.created_at?.split('T')[0]}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => setViewingDoc(null)} className="btn-secondary text-xs">
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
