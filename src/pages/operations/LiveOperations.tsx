import { useState } from 'react';
import { Radio, MapPin, Wrench, Car, RefreshCw } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import liveMapImg from '@/assets/live-map.jpg';
import { MOCK_REQUESTS, MOCK_PROVIDERS } from '@/data/mockData';
import { cn } from '@/lib/utils';

const statusDots: Record<string, string> = {
  in_progress: 'bg-orange-500',
  en_route: 'bg-amber-500',
  matching: 'bg-purple-500',
  completed: 'bg-green-500',
  new: 'bg-blue-500',
  cancelled: 'bg-red-500',
};

export default function LiveOperations() {
  const [selectedJob, setSelectedJob] = useState(MOCK_REQUESTS[0]);
  const [activeFilter, setActiveFilter] = useState('all');

  const activeRequests = MOCK_REQUESTS.filter((r) => !['completed', 'cancelled'].includes(r.status));

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Operations Centre</h1>
          <p className="page-subtitle">Real-time view of all active service requests and provider activity</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
            <div className="live-dot" />
            <span className="text-xs font-semibold text-green-700">Live — Auto-refreshing</span>
          </div>
          <button className="btn-secondary"><RefreshCw className="w-4 h-4" /> Refresh</button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Active Requests', count: 234, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', dot: 'bg-blue-500' },
          { label: 'Matching', count: 45, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', dot: 'bg-purple-500' },
          { label: 'En Route', count: 89, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
          { label: 'In Service', count: 100, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200', dot: 'bg-orange-500' },
          { label: 'Online Providers', count: 892, color: 'text-green-700', bg: 'bg-green-50 border-green-200', dot: 'bg-green-500' },
          { label: 'Emergency', count: 3, color: 'text-red-700', bg: 'bg-red-50 border-red-200', dot: 'bg-red-500' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-3 border flex items-center gap-3', s.bg)}>
            <div className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0', s.dot)} />
            <div>
              <div className={cn('text-xl font-bold', s.color)}>{s.count}</div>
              <div className="text-[11px] text-muted-foreground">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2">
          <div className="section-card h-full min-h-[500px] flex flex-col">
            <div className="section-card-header flex-shrink-0">
              <div className="section-card-title flex items-center gap-2">
                <Radio className="w-4 h-4 text-primary" /> Live Map
              </div>
              <div className="flex gap-2">
                {['all', 'repair', 'towing', 'not_sure'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={cn('text-xs px-2 py-1 rounded transition-colors', activeFilter === f ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80')}
                  >
                    {f === 'all' ? 'All' : f === 'not_sure' ? 'Not Sure' : f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            {/* Live Map Image with overlaid pins */}
            <div className="flex-1 relative overflow-hidden" style={{ minHeight: 420 }}>
              <img
                src={liveMapImg}
                alt="Live Operations Map — Lagos, Nigeria"
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Dark overlay for readability */}
              <div className="absolute inset-0" style={{ background: 'rgba(10,15,25,0.35)' }} />
              {/* Live pins */}
              {[
                { top: '18%', left: '28%', type: 'provider', label: 'John O.', status: 'available' },
                { top: '32%', left: '52%', type: 'job', label: 'RXD-10501', status: 'in_progress' },
                { top: '48%', left: '38%', type: 'provider', label: 'Emeka N.', status: 'busy' },
                { top: '58%', left: '62%', type: 'job', label: 'RXD-10502', status: 'en_route' },
                { top: '22%', left: '68%', type: 'provider', label: 'Chike O.', status: 'available' },
                { top: '68%', left: '22%', type: 'job', label: 'RXD-10503', status: 'matching' },
                { top: '75%', left: '55%', type: 'provider', label: 'Kemi A.', status: 'busy' },
                { top: '42%', left: '75%', type: 'job', label: 'RXD-10504', status: 'in_progress' },
              ].map((pin, i) => (
                <div
                  key={i}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
                  style={{ top: pin.top, left: pin.left }}
                >
                  <div className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-xl cursor-pointer hover:scale-110 transition-transform border border-white/20 backdrop-blur-sm',
                    pin.type === 'provider' && pin.status === 'available' ? 'bg-green-600/90' :
                    pin.type === 'provider' && pin.status === 'busy' ? 'bg-orange-500/90' :
                    pin.status === 'in_progress' ? 'bg-orange-500/90' :
                    pin.status === 'en_route' ? 'bg-amber-500/90' :
                    'bg-purple-500/90'
                  )}>
                    {pin.type === 'provider' ? <Wrench className="w-3 h-3" /> : <Car className="w-3 h-3" />}
                    <span>{pin.label}</span>
                  </div>
                  {/* Pulse ring for active jobs */}
                  {pin.type === 'job' && (
                    <div className="absolute inset-0 rounded-full animate-ping opacity-30"
                      style={{ background: pin.status === 'in_progress' ? '#F97316' : pin.status === 'en_route' ? '#F59E0B' : '#8B5CF6' }}
                    />
                  )}
                </div>
              ))}
              {/* Map attribution */}
              <div className="absolute bottom-2 right-3 text-[10px] text-white/40 z-10">Lagos, Nigeria</div>
            </div>
            <div className="p-3 border-t border-border bg-muted/30 flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-600" /> Provider (Available)</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-orange-500" /> In Service</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-amber-500" /> En Route</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-purple-500" /> Matching</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500" /> Towing</div>
            </div>
          </div>
        </div>

        {/* Right Panel - Live List */}
        <div className="space-y-4">
          {/* Active Jobs */}
          <div className="section-card flex flex-col" style={{ maxHeight: 320 }}>
            <div className="section-card-header flex-shrink-0">
              <div className="section-card-title text-sm">Active Jobs</div>
              <span className="status-badge bg-blue-100 text-blue-700">{activeRequests.length}</span>
            </div>
            <div className="overflow-y-auto divide-y divide-border">
              {MOCK_REQUESTS.map((req) => (
                <div
                  key={req.id}
                  className={cn('p-3 cursor-pointer hover:bg-muted/30 transition-colors', selectedJob?.id === req.id && 'bg-primary/5 border-l-2 border-primary')}
                  onClick={() => setSelectedJob(req)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <div className={cn('w-2 h-2 rounded-full', statusDots[req.status] ?? 'bg-gray-400')} />
                        <span className="font-mono text-xs font-bold text-primary">{req.id}</span>
                      </div>
                      <div className="text-xs font-medium mt-0.5">{req.customerName}</div>
                      <div className="text-[11px] text-muted-foreground truncate max-w-[160px]">{req.problem}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-muted-foreground">{req.serviceType.replace('_', ' ')}</div>
                      {req.amount && <div className="text-xs font-semibold mt-0.5">₦{req.amount.toLocaleString()}</div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Job Detail */}
          {selectedJob && (
            <div className="section-card p-4">
              <div className="font-semibold text-sm mb-3">Job Detail: {selectedJob.id}</div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-muted-foreground" />
                  <span>{selectedJob.vehicleInfo}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="text-xs">{selectedJob.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-muted-foreground" />
                  <span>{selectedJob.providerName ?? <span className="text-muted-foreground italic">Unassigned</span>}</span>
                </div>
                {selectedJob.amount && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>₦{selectedJob.amount.toLocaleString()}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-3">
                <button className="flex-1 btn-secondary text-xs justify-center">View Full</button>
                {!['completed', 'cancelled'].includes(selectedJob.status) && (
                  <button className="flex-1 btn-secondary text-xs justify-center text-orange-600">Reassign</button>
                )}
              </div>
            </div>
          )}

          {/* Online Providers */}
          <div className="section-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold text-sm">Online Providers</div>
              <span className="text-xs font-bold text-green-600">892 online</span>
            </div>
            <div className="space-y-2">
              {MOCK_PROVIDERS.filter((p) => p.isOnline).slice(0, 3).map((p) => (
                <div key={p.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">{p.name.charAt(0)}</div>
                      <div className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-green-500 border border-white" />
                    </div>
                    <div>
                      <div className="text-xs font-medium">{p.name}</div>
                      <div className="text-[10px] text-muted-foreground">{p.specialties[0]}</div>
                    </div>
                  </div>
                  <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-full',
                    p.status === 'active' ? 'bg-green-100 text-green-700' :
                    p.status === 'busy' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-600'
                  )}>
                    {p.status === 'active' ? 'Available' : p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
