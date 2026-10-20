import {
  Users, Wrench, ShieldCheck, Radio, Briefcase, CheckCircle,
  XCircle, DollarSign, AlertTriangle, RefreshCw, TrendingUp,
  Activity, Clock, Star
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import AdminLayout from '@/components/layout/AdminLayout';
import KPICard from '@/components/features/dashboard/KPICard';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700',
  matching: 'bg-purple-100 text-purple-700',
  en_route: 'bg-amber-100 text-amber-700',
  in_progress: 'bg-orange-100 text-orange-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  disputed: 'bg-red-100 text-red-700',
  accepted: 'bg-teal-100 text-teal-700',
  arrived: 'bg-indigo-100 text-indigo-700',
  awaiting_approval: 'bg-yellow-100 text-yellow-700',
  diagnosing: 'bg-cyan-100 text-cyan-700',
};

const statusLabels: Record<string, string> = {
  new: 'New', matching: 'Matching', en_route: 'En Route',
  in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled',
  disputed: 'Disputed', accepted: 'Accepted', arrived: 'Arrived',
  awaiting_approval: 'Awaiting Approval', diagnosing: 'Diagnosing',
  provider_found: 'Provider Found',
};

export default function Dashboard() {
  const {
    kpi,
    revenueData,
    serviceTypes,
    satisfaction,
    availability,
    liveRequests,
    changes,
    isLoading,
    isLiveConnected,
    refetch,
  } = useDashboardStats();

  const formatChange = (item?: { value: number; pct: number | null }, fallbackText: string = '') => {
    if (!item || item.pct === null) return fallbackText;
    const sign = item.pct >= 0 ? '+' : '';
    return `${sign}${item.pct}% vs prev`;
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            RYDEX Operations Overview — {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground bg-muted hover:bg-muted/80 transition-colors"
            title="Refresh dashboard stats"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', isLoading && 'animate-spin')} />
            Refresh
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 border border-green-200">
            <div className="live-dot" />
            <span className="text-xs font-semibold text-green-700">
              {isLiveConnected ? 'Live DB' : 'Demo'}
            </span>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-6">
        <KPICard title="Total Customers" value={kpi.totalCustomers.toLocaleString()} subtitle="Platform users" change={formatChange(changes.newCustomersMonth, "+284 this month")} changeType="positive" icon={Users} iconBg="bg-blue-100" iconColor="text-blue-600" />
        <KPICard title="Pending Approvals" value={kpi.pendingCustomers} subtitle="Customers" alert={kpi.pendingCustomers > 100} icon={ShieldCheck} iconBg="bg-amber-100" iconColor="text-amber-600" />
        <KPICard title="Total Providers" value={kpi.totalProviders.toLocaleString()} subtitle="Service providers" change={formatChange(changes.newProvidersMonth, "+47 this month")} changeType="positive" icon={Wrench} iconBg="bg-purple-100" iconColor="text-purple-600" />
        <KPICard title="Pending Verification" value={kpi.pendingProviders} subtitle="Providers" alert={kpi.pendingProviders > 50} icon={ShieldCheck} iconBg="bg-orange-100" iconColor="text-orange-600" />
        <KPICard title="Online Providers" value={kpi.onlineProviders} subtitle="Available now" emphasis icon={Radio} iconBg="bg-green-100" iconColor="text-green-600" />
        <KPICard title="Active Requests" value={kpi.activeRequests} subtitle="Live jobs" icon={Activity} iconBg="bg-primary/10" iconColor="text-primary" />
        <KPICard title="Active Jobs" value={kpi.activeJobs} subtitle="In service" icon={Briefcase} iconBg="bg-indigo-100" iconColor="text-indigo-600" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <KPICard title="Completed Today" value={kpi.completedToday} change={formatChange(changes.completedToday, "+12% vs yesterday")} changeType="positive" icon={CheckCircle} iconBg="bg-green-100" iconColor="text-green-600" />
        <KPICard title="Cancelled Today" value={kpi.cancelledToday} change={formatChange(changes.cancelledToday, "-3% vs yesterday")} changeType="positive" icon={XCircle} iconBg="bg-red-100" iconColor="text-red-600" />
        <KPICard title="Revenue Today" value={formatCurrency(kpi.revenueToday)} change={formatChange(changes.revenueToday, "+8% vs yesterday")} changeType="positive" emphasis icon={DollarSign} iconBg="bg-primary/10" iconColor="text-primary" />
        <KPICard title="Revenue (Month)" value={formatCurrency(kpi.revenueMonth)} change={formatChange(changes.revenueMonth, "+18% vs last month")} changeType="positive" icon={TrendingUp} iconBg="bg-green-100" iconColor="text-green-600" />
        <KPICard title="Pending Disputes" value={kpi.pendingDisputes} subtitle="Requires review" alert={kpi.pendingDisputes > 20} icon={AlertTriangle} iconBg="bg-red-100" iconColor="text-red-600" />
        <KPICard title="Pending Refunds" value={kpi.pendingRefunds} subtitle="Awaiting action" alert={kpi.pendingRefunds > 10} icon={RefreshCw} iconBg="bg-orange-100" iconColor="text-orange-600" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 section-card">
          <div className="section-card-header">
            <div>
              <div className="section-card-title">Revenue & Jobs</div>
              <div className="text-xs text-muted-foreground">Last 7 months</div>
            </div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(0)}M`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number, name: string) => name === 'revenue' ? [formatCurrency(v), 'Revenue'] : [v.toLocaleString(), 'Jobs']} />
                <Area type="monotone" dataKey="revenue" stroke="#F59E0B" fill="url(#revenueGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Service Type Distribution */}
        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Service Types</div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={serviceTypes} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${value}%`} labelLine={false}>
                  {serviceTypes.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {serviceTypes.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-semibold">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Satisfaction */}
        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Customer Satisfaction</div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="text-sm font-bold">94.7%</span>
            </div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={satisfaction}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[80, 100]} />
                <Tooltip />
                <Bar dataKey="satisfied" fill="#22C55E" radius={[3, 3, 0, 0]} />
                <Bar dataKey="disputed" fill="#EF4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Requests */}
        <div className="lg:col-span-2 section-card">
          <div className="section-card-header">
            <div>
              <div className="section-card-title">Live Requests</div>
              <div className="text-xs text-muted-foreground">Current active service requests</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="live-dot" />
              <span className="text-xs font-semibold text-green-700">Updating live</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Problem</th>
                  <th>Provider</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {liveRequests.slice(0, 5).map((req) => (
                  <tr key={req.id} className="cursor-pointer">
                    <td className="font-mono text-xs font-semibold text-primary">{req.id}</td>
                    <td className="font-medium text-sm">{req.customerName}</td>
                    <td>
                      <span className={cn('status-badge',
                        req.serviceType === 'quick_repair' && 'bg-amber-100 text-amber-700',
                        req.serviceType === 'towing' && 'bg-blue-100 text-blue-700',
                        req.serviceType === 'not_sure' && 'bg-purple-100 text-purple-700',
                        req.serviceType === 'emergency' && 'bg-red-100 text-red-700',
                      )}>
                        {req.serviceType === 'quick_repair' ? 'Repair' : req.serviceType === 'not_sure' ? 'Not Sure' : req.serviceType.charAt(0).toUpperCase() + req.serviceType.slice(1)}
                      </span>
                    </td>
                    <td className="text-xs text-muted-foreground max-w-[200px] truncate">{req.problem}</td>
                    <td className="text-sm">{req.providerName ?? <span className="text-muted-foreground text-xs italic">Unassigned</span>}</td>
                    <td>
                      <span className={cn('status-badge', statusColors[req.status] ?? 'bg-gray-100 text-gray-700')}>
                        {statusLabels[req.status] ?? req.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Provider Availability */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Available', count: availability.available, color: 'bg-green-500', bg: 'bg-green-50 border-green-200' },
          { label: 'Busy / On Job', count: availability.busy, color: 'bg-amber-500', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Offline', count: availability.offline, color: 'bg-gray-400', bg: 'bg-gray-50 border-gray-200' },
          { label: 'Suspended', count: availability.suspended, color: 'bg-red-500', bg: 'bg-red-50 border-red-200' },
        ].map((item) => (
          <div key={item.label} className={cn('rounded-xl p-4 border flex items-center gap-4', item.bg)}>
            <div className={cn('w-3 h-3 rounded-full flex-shrink-0', item.color)} />
            <div>
              <div className="text-xl font-bold text-foreground">{item.count.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
