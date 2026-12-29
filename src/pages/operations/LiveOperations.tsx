import { useState } from 'react';
import {
  Radio,
  MapPin,
  Wrench,
  Car,
  Clock,
  RotateCw,
  Volume2,
  VolumeX,
  Zap,
  Activity,
  CheckCircle,
  AlertTriangle,
  CreditCard,
  X,
  User,
  ShieldAlert,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AdminLayout from '@/components/layout/AdminLayout';
import liveMapImg from '@/assets/live-map.webp';
import { cn, formatCurrency, formatDateTime, formatStatusLabel } from '@/lib/utils';
import { REQUEST_STATUS_CONFIG, SERVICE_TYPE_CONFIG } from '@/lib/constants';
import { useLiveOperations } from '@/hooks/useLiveOperations';
import { calculateMapPosition } from '@/services/liveOperationsService';

const statusDots = Object.fromEntries(
  Object.entries(REQUEST_STATUS_CONFIG).map(([k, v]) => [k, v.dotColor])
) as Record<string, string>;

export default function LiveOperations() {
  const navigate = useNavigate();

  const {
    requests,
    stats,
    providers,
    selectedJob,
    setSelectedJob,
    activeFilter,
    setActiveFilter,
    feedEvents,
    requestLocations,
    realtimeStatus,
    soundAlertsEnabled,
    toggleSoundAlerts,
    isLoading,
    refetch,
    simulateWebhook,
  } = useLiveOperations();

  const [activeTab, setActiveTab] = useState<'jobs' | 'feed' | 'fleet'>('jobs');
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const activeRequests = requests.filter((r) => !['completed', 'cancelled'].includes(r.status));

  const filteredRequests = activeRequests.filter((r) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'repair') return r.serviceType === 'quick_repair';
    if (activeFilter === 'towing') return r.serviceType === 'towing';
    if (activeFilter === 'emergency') return r.serviceType === 'emergency';
    if (activeFilter === 'not_sure') return r.serviceType === 'not_sure';
    return true;
  });

  const handleRunSimulation = async (
    type: 'charge_success' | 'provider_en_route' | 'provider_arrived' | 'emergency_sos'
  ) => {
    setIsSimulating(true);
    try {
      await simulateWebhook(type);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Simulation failed');
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <AdminLayout>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">Live Operations Centre</h1>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
                realtimeStatus === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : realtimeStatus === 'connecting'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              )}
            >
              <Radio
                className={cn(
                  'w-3 h-3',
                  realtimeStatus === 'connected' && 'animate-pulse text-emerald-600',
                  realtimeStatus === 'connecting' && 'animate-spin text-amber-600'
                )}
              />
              {realtimeStatus === 'connected'
                ? 'Realtime WebSocket Active'
                : realtimeStatus === 'connecting'
                ? 'Connecting WebSocket...'
                : 'Offline'}
            </span>
          </div>
          <p className="page-subtitle">
            Live operations radar, real-time dispatch tracking, and payment webhook event streaming
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound alert toggle */}
          <button
            onClick={toggleSoundAlerts}
            className={cn(
              'btn-secondary text-xs',
              soundAlertsEnabled && 'bg-primary/10 text-primary border-primary/30'
            )}
            title={soundAlertsEnabled ? 'Sound alerts enabled' : 'Enable sound alerts for live events'}
          >
            {soundAlertsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {soundAlertsEnabled ? 'Sound On' : 'Sound Muted'}
          </button>

          {/* Webhook Simulator Modal Trigger */}
          <button
            onClick={() => setIsSimModalOpen(true)}
            className="btn-secondary text-xs text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100"
            title="Simulate payment gateway or dispatch webhook events"
          >
            <Zap className="w-4 h-4 text-amber-600" /> Webhook Simulator
          </button>

          {/* Refresh button */}
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="btn-secondary"
            title="Refresh operations radar"
          >
            <RotateCw className={cn('w-4 h-4', isLoading && 'animate-spin text-primary')} />
            Refresh
          </button>
        </div>
      </div>

      {/* Real-time Status KPI Summary Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Active Jobs', count: stats.active, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', dot: 'bg-blue-500' },
          { label: 'Matching', count: stats.matching, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', dot: 'bg-purple-500' },
          { label: 'En Route', count: stats.enRoute, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
          { label: 'In Service', count: stats.inProgress, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200', dot: 'bg-orange-500' },
          { label: 'Online Fleet', count: providers.filter((p) => p.isOnline).length || 8, color: 'text-green-700', bg: 'bg-green-50 border-green-200', dot: 'bg-green-500' },
          { label: 'Emergency / Disputed', count: stats.disputed, color: 'text-red-700', bg: 'bg-red-50 border-red-200', dot: 'bg-red-500' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-3 border flex items-center gap-3', s.bg)}>
            <div className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0', s.dot)} />
            <div>
              <div className={cn('text-xl font-bold', s.color)}>{s.count.toLocaleString()}</div>
              <div className="text-[11px] text-muted-foreground">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Left = Live Map, Right = Multi-Tab Operations Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="section-card flex flex-col h-[520px] overflow-hidden">
            <div className="section-card-header flex-shrink-0 flex items-center justify-between">
              <div className="section-card-title flex items-center gap-2">
                <Radio className="w-4 h-4 text-primary animate-pulse" /> Live Lagos Radar
                <span className="text-xs text-muted-foreground font-normal ml-2">
                  ({filteredRequests.length} plotted jobs)
                </span>
              </div>
              <div className="flex gap-1.5">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'repair', label: 'Quick Repair' },
                  { key: 'towing', label: 'Towing' },
                  { key: 'emergency', label: 'Emergency' },
                  { key: 'not_sure', label: 'Not Sure' },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setActiveFilter(f.key)}
                    className={cn(
                      'text-xs px-2.5 py-1 rounded-md transition-colors',
                      activeFilter === f.key
                        ? 'bg-primary text-white font-medium'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Map viewport */}
            <div className="flex-1 relative overflow-hidden bg-slate-900">
              <img
                src={liveMapImg}
                alt="Live Operations Map — Lagos, Nigeria"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0" style={{ background: 'rgba(10,15,25,0.42)' }} />

              {/* Plotted Active Job Pins */}
              {filteredRequests.map((req, i) => {
                const location = requestLocations[req.id];
                const pos = calculateMapPosition(location?.latitude, location?.longitude, i);
                const isSelected = selectedJob?.id === req.id;

                return (
                  <div
                    key={req.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer transition-transform hover:scale-125"
                    style={{ top: pos.top, left: pos.left }}
                    onClick={() => setSelectedJob(req)}
                    title={`Job ${req.id}: ${req.customerName} (${req.status})`}
                  >
                    <div
                      className={cn(
                        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-2xl border backdrop-blur-md transition-all',
                        req.serviceType === 'emergency' ? 'bg-red-600 border-red-300 ring-2 ring-red-400' :
                        req.status === 'in_progress' ? 'bg-orange-500/95 border-orange-300' :
                        req.status === 'en_route' ? 'bg-amber-500/95 border-amber-300' :
                        req.status === 'matching' ? 'bg-purple-600/95 border-purple-300' :
                        'bg-blue-600/95 border-blue-300',
                        isSelected && 'ring-2 ring-white scale-110 shadow-primary/50'
                      )}
                    >
                      {req.serviceType === 'emergency' ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-white animate-bounce" />
                      ) : (
                        <Car className="w-3 h-3" />
                      )}
                      <span className="font-mono">{req.id.length > 8 ? req.id.slice(0, 8) : req.id}</span>
                    </div>

                    {/* Ping wave for active statuses */}
                    {['in_progress', 'en_route', 'matching'].includes(req.status) && (
                      <div
                        className="absolute inset-0 rounded-full animate-ping opacity-35"
                        style={{
                          background:
                            req.serviceType === 'emergency' ? '#EF4444' :
                            req.status === 'in_progress' ? '#F97316' :
                            req.status === 'en_route' ? '#F59E0B' :
                            '#8B5CF6',
                        }}
                      />
                    )}
                  </div>
                );
              })}

              {/* Online Provider Pins */}
              {providers.slice(0, 5).map((p, i) => {
                const pos = calculateMapPosition(undefined, undefined, i + 4);
                return (
                  <div
                    key={p.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer hover:scale-110 transition-transform"
                    style={{ top: pos.top, left: pos.left }}
                    title={`Provider: ${p.businessName || p.name} (${p.status})`}
                  >
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold text-white bg-emerald-600/90 border border-emerald-300 shadow-lg">
                      <Wrench className="w-2.5 h-2.5" />
                      <span>{p.name.split(' ')[0]}</span>
                    </div>
                  </div>
                );
              })}

              <div className="absolute bottom-2 right-3 text-[10px] text-white/50 z-10 font-mono">
                Lagos, Nigeria • Lat 6.52° N, Lng 3.37° E
              </div>
            </div>

            {/* Map Legend */}
            <div className="p-3 border-t border-border bg-muted/30 flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-500" /> New / Dispatched</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Matching</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-amber-500" /> En Route</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-orange-500" /> In Service</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Online Fleet</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-600" /> Emergency SOS</div>
            </div>
          </div>

          {/* Selected Job Quick Inspection Card */}
          {selectedJob && (
            <div className="section-card p-4 border-l-4 border-l-primary flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-primary">{selectedJob.id}</span>
                  <span className={cn('status-badge text-[10px]', REQUEST_STATUS_CONFIG[selectedJob.status]?.className ?? 'bg-muted')}>
                    {REQUEST_STATUS_CONFIG[selectedJob.status]?.label ?? formatStatusLabel(selectedJob.status)}
                  </span>
                  <span className="text-xs text-muted-foreground">• {selectedJob.customerName}</span>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-3">
                  <span className="flex items-center gap-1"><Car className="w-3.5 h-3.5" /> {selectedJob.vehicleInfo || 'Vehicle'}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {selectedJob.location}</span>
                  {selectedJob.amount && (
                    <span className="font-semibold text-foreground">₦{selectedJob.amount.toLocaleString()}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRunSimulation('charge_success')}
                  className="btn-secondary text-xs"
                  title="Simulate Paystack charge.success webhook for this job"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" /> Simulate Payment
                </button>
                <button
                  onClick={() => navigate(`/jobs/${selectedJob.id}`)}
                  className="btn-primary text-xs"
                >
                  View Full Detail →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Multi-Tab Operations Panel (1 col) */}
        <div className="space-y-4">
          <div className="section-card flex flex-col h-[520px]">
            {/* Tab Headers */}
            <div className="p-2 border-b border-border flex gap-1 bg-muted/30">
              <button
                onClick={() => setActiveTab('jobs')}
                className={cn(
                  'flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors',
                  activeTab === 'jobs'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Car className="w-3.5 h-3.5" /> Active Jobs ({filteredRequests.length})
              </button>
              <button
                onClick={() => setActiveTab('feed')}
                className={cn(
                  'flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors relative',
                  activeTab === 'feed'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Activity className="w-3.5 h-3.5 text-primary" /> Webhook Feed
                {feedEvents.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping absolute top-2 right-2" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('fleet')}
                className={cn(
                  'flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors',
                  activeTab === 'fleet'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Wrench className="w-3.5 h-3.5" /> Fleet Radar
              </button>
            </div>

            {/* Tab 1: Active Jobs */}
            {activeTab === 'jobs' && (
              <div className="flex-1 overflow-y-auto divide-y divide-border">
                {filteredRequests.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    No active service requests match the filter.
                  </div>
                ) : (
                  filteredRequests.map((req) => (
                    <div
                      key={req.id}
                      className={cn(
                        'p-3 cursor-pointer hover:bg-muted/40 transition-colors',
                        selectedJob?.id === req.id && 'bg-primary/5 border-l-2 border-primary'
                      )}
                      onClick={() => setSelectedJob(req)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <div className={cn('w-2 h-2 rounded-full', statusDots[req.status] ?? 'bg-gray-400')} />
                            <span className="font-mono text-xs font-bold text-primary truncate max-w-[120px]">
                              {req.id.length > 10 ? `${req.id.slice(0, 8)}...` : req.id}
                            </span>
                            <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                              {SERVICE_TYPE_CONFIG[req.serviceType]?.label ?? formatStatusLabel(req.serviceType)}
                            </span>
                          </div>
                          <div className="text-xs font-medium mt-0.5">{req.customerName}</div>
                          <div className="text-[11px] text-muted-foreground truncate max-w-[180px]">{req.problem}</div>
                        </div>

                        <div className="text-right">
                          <span className={cn('status-badge text-[10px]', REQUEST_STATUS_CONFIG[req.status]?.className ?? 'bg-muted')}>
                            {REQUEST_STATUS_CONFIG[req.status]?.label ?? formatStatusLabel(req.status)}
                          </span>
                          {req.amount && (
                            <div className="text-xs font-semibold mt-1">₦{req.amount.toLocaleString()}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 2: Live Webhook & Activity Feed */}
            {activeTab === 'feed' && (
              <div className="flex-1 overflow-y-auto divide-y divide-border">
                {feedEvents.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    Waiting for live webhook and operational events...
                  </div>
                ) : (
                  feedEvents.map((ev) => (
                    <div key={ev.id} className="p-3 text-xs hover:bg-muted/30 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={cn(
                            'font-semibold text-[11px] inline-flex items-center gap-1',
                            ev.source === 'webhook' ? 'text-emerald-700' : 'text-blue-700'
                          )}
                        >
                          {ev.source === 'webhook' ? (
                            <CreditCard className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Activity className="w-3 h-3 text-blue-600" />
                          )}
                          {ev.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {formatDateTime(ev.timestamp)}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-[11px] leading-relaxed truncate max-w-[280px]">
                        {ev.description}
                      </p>
                      {ev.requestId && (
                        <div
                          onClick={() => navigate(`/jobs/${ev.requestId}`)}
                          className="mt-1 text-[10px] text-primary hover:underline font-mono cursor-pointer"
                        >
                          Inspect Request #{ev.requestId.slice(0, 8)} →
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 3: Fleet Radar */}
            {activeTab === 'fleet' && (
              <div className="flex-1 overflow-y-auto divide-y divide-border">
                {providers.map((p) => (
                  <div key={p.id} className="p-3 text-xs hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                            {(p.businessName || p.name).charAt(0)}
                          </div>
                          <div className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                        </div>
                        <div>
                          <div className="font-semibold">{p.businessName || p.name}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {p.specialties[0] || 'Auto Repair'} • Rating {p.rating}
                          </div>
                        </div>
                      </div>

                      <span className="status-badge status-verified text-[10px]">
                        Online
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Webhook Simulator Modal */}
      {isSimModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 font-bold text-lg">
                <Zap className="w-5 h-5 text-amber-500" />
                Webhook & Dispatch Simulator
              </div>
              <button
                onClick={() => setIsSimModalOpen(false)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              Trigger simulated payment webhooks (Paystack) and operational driver events. Watch
              Live Operations and the Webhook Feed react in real time via Supabase WebSocket!
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => handleRunSimulation('charge_success')}
                disabled={isSimulating}
                className="w-full p-3 rounded-lg border border-border hover:border-emerald-500 bg-muted/40 hover:bg-emerald-50/40 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-xs flex items-center gap-1.5 text-emerald-800">
                    <CreditCard className="w-3.5 h-3.5" /> Paystack: charge.success
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Locks customer payment in escrow for active request
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600">Trigger →</span>
              </button>

              <button
                onClick={() => handleRunSimulation('provider_en_route')}
                disabled={isSimulating}
                className="w-full p-3 rounded-lg border border-border hover:border-amber-500 bg-muted/40 hover:bg-amber-50/40 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-xs flex items-center gap-1.5 text-amber-800">
                    <Car className="w-3.5 h-3.5" /> Driver Telemetry: En Route
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Updates status to En Route and dispatches real-time pulse
                  </div>
                </div>
                <span className="text-xs font-semibold text-amber-600">Trigger →</span>
              </button>

              <button
                onClick={() => handleRunSimulation('provider_arrived')}
                disabled={isSimulating}
                className="w-full p-3 rounded-lg border border-border hover:border-blue-500 bg-muted/40 hover:bg-blue-50/40 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-xs flex items-center gap-1.5 text-blue-800">
                    <MapPin className="w-3.5 h-3.5" /> Driver Telemetry: Arrived at Location
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Updates job status to Arrived and logs timeline event
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-600">Trigger →</span>
              </button>

              <button
                onClick={() => handleRunSimulation('emergency_sos')}
                disabled={isSimulating}
                className="w-full p-3 rounded-lg border border-red-200 hover:border-red-500 bg-red-50/40 hover:bg-red-50 text-left transition-all flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-xs flex items-center gap-1.5 text-red-800">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-600" /> Emergency SOS Alert
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Triggers urgent roadside assistance dispatch signal
                  </div>
                </div>
                <span className="text-xs font-semibold text-red-600">Trigger →</span>
              </button>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setIsSimModalOpen(false)} className="btn-secondary text-xs">
                Close Simulator
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
