import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Phone, Car, User, Wrench, DollarSign, Star, AlertTriangle, Clock, CheckCircle, MessageSquare, RefreshCw } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_REQUESTS, formatDateTime, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = MOCK_REQUESTS.find((r) => r.id === id) ?? MOCK_REQUESTS[0];

  const statusColors: Record<string, string> = {
    in_progress: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
    disputed: 'bg-red-100 text-red-800',
    en_route: 'bg-amber-100 text-amber-700',
    matching: 'bg-purple-100 text-purple-700',
    new: 'bg-blue-100 text-blue-700',
  };

  const paymentStatusColors: Record<string, string> = {
    held: 'bg-amber-100 text-amber-700',
    released: 'bg-green-100 text-green-700',
    pending: 'bg-gray-100 text-gray-600',
    disputed: 'bg-red-100 text-red-700',
    refunded: 'bg-purple-100 text-purple-700',
  };

  return (
    <AdminLayout>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/requests')} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold font-mono">{job.id}</h1>
            <span className={cn('status-badge', statusColors[job.status] ?? 'bg-gray-100 text-gray-700')}>
              {job.status.replace(/_/g, ' ')}
            </span>
            {job.status === 'disputed' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3" /> DISPUTE ACTIVE
              </span>
            )}
          </div>
          <p className="page-subtitle">{formatDateTime(job.createdAt)}</p>
        </div>
        <div className="ml-auto flex gap-2">
          {job.status === 'in_progress' && (
            <button className="btn-secondary"><RefreshCw className="w-4 h-4" /> Reassign Provider</button>
          )}
          <button className="btn-secondary"><MessageSquare className="w-4 h-4" /> Contact</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Customer & Provider */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="section-card p-5">
              <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <User className="w-4 h-4" /> Customer
              </div>
              <div className="font-bold text-lg">{job.customerName}</div>
              <div className="text-xs text-muted-foreground">{job.customerId}</div>
              <div className="flex items-center gap-2 mt-3 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>+234 803 456 7890</span>
              </div>
              <button className="btn-secondary w-full mt-3 text-xs justify-center">View Customer Profile</button>
            </div>
            <div className="section-card p-5">
              <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <Wrench className="w-4 h-4" /> Service Provider
              </div>
              {job.providerName ? (
                <>
                  <div className="font-bold text-lg">{job.providerName}</div>
                  <div className="text-xs text-muted-foreground">{job.providerId}</div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="status-badge status-verified text-xs">Verified</span>
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 ml-2" />
                    <span className="text-sm font-semibold">4.9</span>
                  </div>
                  <div className="flex items-center gap-2 mt-3 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>+234 803 111 2222</span>
                  </div>
                  <button className="btn-secondary w-full mt-3 text-xs justify-center">View Provider Profile</button>
                </>
              ) : (
                <div className="flex flex-col items-center py-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-2">
                    <Wrench className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No provider assigned yet</p>
                  <button className="btn-primary mt-3 text-xs">Manually Assign Provider</button>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle & Problem */}
          <div className="section-card p-5">
            <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              <Car className="w-4 h-4" /> Vehicle & Problem
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Vehicle</div>
                <div className="font-semibold">{job.vehicleInfo}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Service Type</div>
                <span className={cn('status-badge',
                  job.serviceType === 'quick_repair' ? 'bg-amber-100 text-amber-700' :
                  job.serviceType === 'towing' ? 'bg-blue-100 text-blue-700' :
                  job.serviceType === 'not_sure' ? 'bg-purple-100 text-purple-700' :
                  'bg-red-100 text-red-700'
                )}>
                  {job.serviceType.replace('_', ' ')}
                </span>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-muted-foreground mb-1">Customer Description</div>
                <div className="text-sm bg-muted/50 p-3 rounded-lg">{job.problem}</div>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="section-card p-5">
            <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              <MapPin className="w-4 h-4" /> Location
            </div>
            <div className="flex items-start gap-2 mb-3">
              <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <span className="text-sm">{job.location}</span>
            </div>
            <div className="h-40 rounded-lg bg-muted flex items-center justify-center border-2 border-dashed border-border">
              <div className="text-center">
                <MapPin className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Map integration (Supabase backend required)</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="section-card p-5">
            <div className="section-card-title mb-4">Job Timeline</div>
            <div className="space-y-3">
              {[
                { time: '09:15', event: 'Customer submitted request', icon: CheckCircle, color: 'text-blue-600 bg-blue-100' },
                { time: '09:17', event: 'Matching provider in area', icon: Clock, color: 'text-purple-600 bg-purple-100' },
                { time: '09:22', event: `${job.providerName ?? 'Provider'} accepted the request`, icon: CheckCircle, color: 'text-green-600 bg-green-100' },
                { time: '09:38', event: `${job.providerName ?? 'Provider'} is en route — ETA 12 mins`, icon: CheckCircle, color: 'text-amber-600 bg-amber-100' },
                ...(job.status === 'in_progress' ? [{ time: '09:42', event: 'Provider arrived at location', icon: CheckCircle, color: 'text-green-600 bg-green-100' }] : []),
                ...(job.status === 'completed' ? [
                  { time: '09:42', event: 'Provider arrived at location', icon: CheckCircle, color: 'text-green-600 bg-green-100' },
                  { time: '09:50', event: 'Diagnosis completed', icon: CheckCircle, color: 'text-green-600 bg-green-100' },
                  { time: '09:20', event: 'Job completed. Customer confirmed service.', icon: CheckCircle, color: 'text-green-600 bg-green-100' },
                ] : []),
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={cn('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0', item.color)}>
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-sm">{item.event}</div>
                    <div className="text-xs text-muted-foreground">Today, {item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Payment */}
          <div className="section-card p-5">
            <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              <DollarSign className="w-4 h-4" /> Payment Summary
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service Amount</span>
                <span className="font-semibold">{job.amount ? formatCurrency(job.amount) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform Fee (10%)</span>
                <span>{job.amount ? formatCurrency(job.amount * 0.1) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Provider Payout</span>
                <span>{job.amount ? formatCurrency(job.amount * 0.9) : '—'}</span>
              </div>
              <div className="border-t border-border pt-2 mt-2 flex justify-between font-bold">
                <span>Customer Paid</span>
                <span className="text-primary">{job.amount ? formatCurrency(job.amount) : '—'}</span>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Payment Status</span>
                <span className={cn('status-badge', paymentStatusColors[job.paymentStatus ?? 'pending'])}>
                  {job.paymentStatus ?? 'pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Rating */}
          {job.rating !== undefined && (
            <div className="section-card p-5">
              <div className="section-card-title mb-3">Customer Rating</div>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={cn('w-6 h-6', star <= (job.rating ?? 0) ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground')} />
                ))}
                <span className="text-xl font-bold ml-2">{job.rating}/5</span>
              </div>
            </div>
          )}

          {/* Admin Actions */}
          <div className="section-card p-5">
            <div className="section-card-title mb-3">Admin Actions</div>
            <div className="space-y-2">
              <button className="w-full btn-secondary justify-center"><RefreshCw className="w-4 h-4" /> Reassign Provider</button>
              <button className="w-full btn-secondary justify-center"><MessageSquare className="w-4 h-4" /> Contact Customer</button>
              <button className="w-full btn-secondary justify-center"><Phone className="w-4 h-4" /> Contact Provider</button>
              <button className="w-full btn-secondary justify-center"><AlertTriangle className="w-4 h-4 text-orange-500" /> Open Dispute</button>
              {job.status === 'in_progress' && (
                <button className="w-full btn-danger justify-center">Cancel Job</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
