import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, ShieldCheck, Star, Briefcase, DollarSign, AlertTriangle, Ban, CheckCircle, MessageSquare } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_PROVIDERS, MOCK_REQUESTS, formatDate, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function ProviderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const provider = MOCK_PROVIDERS.find((p) => p.id === id) ?? MOCK_PROVIDERS[0];
  const providerJobs = MOCK_REQUESTS.filter((r) => r.providerId === provider.id);

  return (
    <AdminLayout>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/providers')} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">{provider.name}</h1>
            {provider.verificationStatus === 'verified' && (
              <span className="flex items-center gap-1 status-badge status-verified">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Provider
              </span>
            )}
          </div>
          <p className="page-subtitle">{provider.businessName ?? provider.email}</p>
        </div>
        <div className="ml-auto flex gap-2">
          {provider.status === 'active' ? (
            <button onClick={() => toast.warning(`${provider.name} has been suspended`)} className="btn-danger">
              <Ban className="w-4 h-4" /> Suspend
            </button>
          ) : (
            <button onClick={() => toast.success(`${provider.name} has been reactivated`)} className="btn-primary">
              <CheckCircle className="w-4 h-4" /> Reactivate
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="space-y-4">
          <div className="section-card p-6">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                {provider.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-lg font-bold">{provider.name}</h2>
                <p className="text-sm text-muted-foreground">{provider.businessName}</p>
                <div className="flex items-center gap-1 mt-1">
                  <div className={cn('w-2 h-2 rounded-full', provider.isOnline ? 'bg-green-500' : 'bg-gray-400')} />
                  <span className="text-xs text-muted-foreground">{provider.isOnline ? 'Online' : 'Offline'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" />{provider.email}</div>
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" />{provider.phone}</div>
              <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" />{provider.location}</div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1">
              {provider.specialties.map((s) => (
                <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">{s}</span>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-border">
              <div className="text-center">
                <div className="text-xl font-bold text-primary">{provider.completedJobs}</div>
                <div className="text-[11px] text-muted-foreground">Completed Jobs</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="text-xl font-bold">{provider.rating > 0 ? provider.rating.toFixed(1) : 'N/A'}</span>
                </div>
                <div className="text-[11px] text-muted-foreground">Rating</div>
              </div>
              <div className="text-center">
                <div className={cn('text-xl font-bold', provider.disputes > 0 && 'text-destructive')}>{provider.disputes}</div>
                <div className="text-[11px] text-muted-foreground">Disputes</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{provider.acceptanceRate}%</div>
                <div className="text-[11px] text-muted-foreground">Acceptance Rate</div>
              </div>
            </div>

            <button className="w-full btn-secondary justify-center mt-4">
              <MessageSquare className="w-4 h-4" /> Contact Provider
            </button>
          </div>

          {/* Performance */}
          <div className="section-card p-5">
            <div className="section-card-title mb-3">Performance</div>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Avg Response Time', value: provider.avgResponseTime },
                { label: 'Avg Arrival Time', value: provider.avgArrivalTime },
                { label: 'Total Jobs', value: provider.totalJobs },
                { label: 'Cancellations', value: provider.cancelledJobs },
                { label: 'Total Earnings', value: provider.totalEarnings > 0 ? formatCurrency(provider.totalEarnings) : 'N/A' },
                { label: 'Complaints', value: provider.complaints },
              ].map((item) => (
                <div key={item.label} className="flex justify-between py-1 border-b border-border/50 last:border-0">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Jobs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-card-title">Job History</div>
            </div>
            {providerJobs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Customer</th>
                      <th>Problem</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {providerJobs.map((job) => (
                      <tr key={job.id} className="cursor-pointer" onClick={() => navigate(`/jobs/${job.id}`)}>
                        <td className="font-mono text-xs font-bold text-primary">{job.id}</td>
                        <td className="text-sm">{job.customerName}</td>
                        <td className="text-xs text-muted-foreground max-w-[160px] truncate">{job.problem}</td>
                        <td className="text-sm font-medium">{job.amount ? `₦${job.amount.toLocaleString()}` : '—'}</td>
                        <td>
                          <span className={cn('status-badge',
                            job.status === 'completed' ? 'status-completed' :
                            job.status === 'in_progress' ? 'bg-orange-100 text-orange-700' :
                            job.status === 'disputed' ? 'status-disputed' :
                            'bg-gray-100 text-gray-600'
                          )}>
                            {job.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>
                          {job.rating ? (
                            <span className="flex items-center gap-1 text-sm">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />{job.rating}
                            </span>
                          ) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-muted-foreground">No jobs recorded for this provider yet.</div>
            )}
          </div>

          {/* Notes */}
          <div className="section-card p-5">
            <div className="section-card-title mb-3">Internal Notes</div>
            <textarea className="input-field resize-none h-24 text-sm" placeholder="Add internal notes about this provider..." />
            <div className="flex justify-end mt-2">
              <button onClick={() => toast.success('Note saved')} className="btn-primary text-xs">Save Note</button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
