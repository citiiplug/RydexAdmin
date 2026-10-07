import { useState } from 'react';
import { ShieldCheck, ShieldX, AlertCircle, FileText, Phone, Mail, MapPin, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_PROVIDERS } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type QueueTab = 'pending' | 'under_review' | 'verified' | 'rejected' | 'suspended';

const tabs: { id: QueueTab; label: string; count: number; color: string }[] = [
  { id: 'pending', label: 'Pending', count: 67, color: 'text-amber-700' },
  { id: 'under_review', label: 'Under Review', count: 12, color: 'text-purple-700' },
  { id: 'verified', label: 'Verified', count: 2987, color: 'text-green-700' },
  { id: 'rejected', label: 'Rejected', count: 234, color: 'text-red-700' },
  { id: 'suspended', label: 'Suspended', count: 45, color: 'text-gray-600' },
];

const MOCK_QUEUE_PROVIDERS = [
  { id: 'prov-new-001', name: 'Segun Adelowo', businessName: 'Segun Auto Electric', phone: '+234 805 777 8888', email: 'segun.auto@gmail.com', location: 'Surulere, Lagos', specialties: ['Auto Electrician', 'AC Specialist'], experience: '8 years', submittedAt: '2026-09-28', docs: { id: true, cac: false, cert: true, bank: true }, status: 'pending' },
  { id: 'prov-new-002', name: 'Biodun Akinwale', businessName: 'Biodun Mobile Workshop', phone: '+234 803 234 5678', email: 'biodun.workshop@gmail.com', location: 'Gbagada, Lagos', specialties: ['General Mechanic', 'Brake Specialist'], experience: '5 years', submittedAt: '2026-09-30', docs: { id: true, cac: true, cert: false, bank: true }, status: 'pending' },
  { id: 'prov-new-003', name: 'Nneka Obi', businessName: 'Nneka Auto Care', phone: '+234 812 456 7890', email: 'nneka.auto@gmail.com', location: 'Asaba, Delta', specialties: ['Tyre Technician', 'Battery Specialist'], experience: '3 years', submittedAt: '2026-10-01', docs: { id: true, cac: true, cert: true, bank: true }, status: 'under_review' },
  { id: 'prov-new-004', name: 'Chukwuemeka Odu', businessName: 'Emeka Diagnostics', phone: '+234 806 789 0123', email: 'emeka.diag@gmail.com', location: 'Enugu', specialties: ['Diagnostic Specialist'], experience: '12 years', submittedAt: '2026-10-02', docs: { id: true, cac: true, cert: true, bank: true }, status: 'pending' },
];

export default function VerificationQueue() {
  const [activeTab, setActiveTab] = useState<QueueTab>('pending');
  const [selectedProvider, setSelectedProvider] = useState(MOCK_QUEUE_PROVIDERS[0]);

  const queueProviders = MOCK_QUEUE_PROVIDERS.filter((p) => p.status === activeTab || (activeTab === 'under_review' && p.status === 'under_review'));

  const handleApprove = (name: string) => {
    toast.success(`Provider ${name} has been approved and verified.`);
  };

  const handleReject = (name: string) => {
    toast.error(`Provider ${name} application has been rejected.`);
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Provider Verification Centre</h1>
          <p className="page-subtitle">Review and approve service provider applications and documents</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors border',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-white border-border text-muted-foreground hover:bg-muted'
            )}
          >
            {tab.label}
            <span className={cn('ml-2 px-1.5 py-0.5 rounded-full text-xs font-bold', activeTab === tab.id ? 'bg-white/20' : 'bg-muted', tab.color)}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Provider List */}
        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Queue ({queueProviders.length > 0 ? queueProviders.length : MOCK_QUEUE_PROVIDERS.length})</div>
          </div>
          <div className="divide-y divide-border">
            {(queueProviders.length > 0 ? queueProviders : MOCK_QUEUE_PROVIDERS).map((provider) => (
              <div
                key={provider.id}
                className={cn('p-4 cursor-pointer hover:bg-muted/30 transition-colors', selectedProvider.id === provider.id && 'bg-primary/5 border-l-2 border-primary')}
                onClick={() => setSelectedProvider(provider)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-sm">{provider.name}</div>
                    <div className="text-xs text-muted-foreground">{provider.businessName}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {provider.location}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={cn('status-badge',
                      provider.status === 'pending' ? 'status-pending' :
                      provider.status === 'under_review' ? 'bg-purple-100 text-purple-700' :
                      'status-active'
                    )}>
                      {provider.status.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{provider.submittedAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Provider Detail */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header */}
          <div className="section-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold bg-purple-600">
                  {selectedProvider.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{selectedProvider.name}</h2>
                  <p className="text-muted-foreground text-sm">{selectedProvider.businessName}</p>
                  <div className="flex gap-2 mt-2">
                    {selectedProvider.specialties.map((s) => (
                      <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleApprove(selectedProvider.name)} className="btn-primary bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4" /> Approve
                </button>
                <button onClick={() => handleReject(selectedProvider.name)} className="btn-danger">
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{selectedProvider.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="truncate">{selectedProvider.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{selectedProvider.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span>{selectedProvider.experience} experience</span>
              </div>
            </div>
          </div>

          {/* Document Checklist */}
          <div className="section-card p-6">
            <div className="section-card-title mb-4">Document Verification</div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'id', label: 'Government-Issued ID', desc: 'NIN, Drivers License or International Passport' },
                { key: 'cac', label: 'Business Registration (CAC)', desc: 'Certificate of Incorporation or Business Name' },
                { key: 'cert', label: 'Professional Certification', desc: 'Trade certificates or professional qualifications' },
                { key: 'bank', label: 'Bank Account Information', desc: 'Verified bank account for payouts' },
              ].map((doc) => {
                const isProvided = selectedProvider.docs[doc.key as keyof typeof selectedProvider.docs];
                return (
                  <div key={doc.key} className={cn('rounded-lg p-4 border-2 flex items-start gap-3', isProvided ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200')}>
                    {isProvided ? (
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-sm font-semibold">{doc.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{doc.desc}</div>
                      {isProvided && (
                        <button className="mt-2 flex items-center gap-1 text-xs text-primary hover:underline">
                          <Eye className="w-3 h-3" /> View Document
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="section-card p-6">
            <div className="section-card-title mb-4">Admin Actions</div>
            <div className="flex flex-wrap gap-2 mb-4">
              <button onClick={() => handleApprove(selectedProvider.name)} className="btn-primary" style={{ background: 'hsl(142 71% 45%)' }}>
                <ShieldCheck className="w-4 h-4" /> Approve Provider
              </button>
              <button onClick={() => handleReject(selectedProvider.name)} className="btn-danger">
                <ShieldX className="w-4 h-4" /> Reject Application
              </button>
              <button className="btn-secondary">
                <AlertCircle className="w-4 h-4" /> Request More Info
              </button>
              <button className="btn-secondary">
                <FileText className="w-4 h-4" /> Add Note
              </button>
            </div>
            <textarea className="input-field resize-none h-20 text-sm" placeholder="Provide a reason or internal note for this decision..." />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
