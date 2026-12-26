import AdminLayout from '@/components/layout/AdminLayout';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { formatCurrency } from '@/lib/utils';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function Analytics() {
  const { kpi, revenueData, serviceTypes, satisfaction, availability, changes, isLoading, isLiveConnected, lastUpdated, refetch } = useDashboardStats();
  const revenueChange = changes.revenueMonth?.pct;

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">Analytics</h1>
            <span className={`status-badge ${isLiveConnected ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {isLiveConnected ? 'Live data' : 'Demo data'}
            </span>
          </div>
          <p className="page-subtitle">Platform metrics from the dashboard analytics API</p>
        </div>
        <button onClick={() => refetch()} disabled={isLoading} className="btn-secondary">Refresh</button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Gross Transaction Value', value: formatCurrency(kpi.revenueMonth), detail: revenueChange == null ? 'Current month' : `${revenueChange >= 0 ? '+' : ''}${revenueChange.toFixed(1)}% vs previous period` },
          { label: 'Active Requests', value: kpi.activeRequests.toLocaleString(), detail: `${kpi.activeJobs.toLocaleString()} active jobs` },
          { label: 'Completed Today', value: kpi.completedToday.toLocaleString(), detail: `${kpi.cancelledToday.toLocaleString()} cancelled today` },
          { label: 'Online Providers', value: kpi.onlineProviders.toLocaleString(), detail: `${kpi.totalProviders.toLocaleString()} providers total` },
        ].map((metric) => (
          <div key={metric.label} className="section-card p-5">
            <div className="text-xs text-muted-foreground font-semibold uppercase mb-2">{metric.label}</div>
            <div className="text-2xl font-bold">{metric.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{metric.detail}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <div className="section-card">
          <div className="section-card-header"><div className="section-card-title">Revenue and Jobs</div></div>
          <div className="p-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="analyticsRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="revenue" tick={{ fontSize: 11 }} tickFormatter={(value) => `${Math.round(value / 1000000)}M`} />
                <YAxis yAxisId="jobs" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value, name) => [name === 'GMV' ? formatCurrency(Number(value)) : Number(value).toLocaleString(), name]} />
                <Legend />
                <Area yAxisId="revenue" type="monotone" dataKey="revenue" name="GMV" stroke="#059669" fill="url(#analyticsRevenue)" strokeWidth={2} />
                <Line yAxisId="jobs" type="monotone" dataKey="jobs" name="Jobs" stroke="#F97316" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="section-card">
          <div className="section-card-header"><div className="section-card-title">Service Type Distribution</div></div>
          <div className="p-5 h-[300px] flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={serviceTypes} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                    {serviceTypes.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Share']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {serviceTypes.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />{item.name}</span>
                  <span className="font-semibold">{Number(item.value).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="section-card">
          <div className="section-card-header"><div className="section-card-title">Customer Satisfaction and Disputes</div></div>
          <div className="p-5 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={satisfaction}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`]} />
                <Legend />
                <Line type="monotone" dataKey="satisfied" name="Satisfied" stroke="#059669" strokeWidth={2} />
                <Line type="monotone" dataKey="disputed" name="Disputed" stroke="#DC2626" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="section-card">
          <div className="section-card-header"><div className="section-card-title">Provider Availability</div></div>
          <div className="p-5 space-y-5">
            {[
              { label: 'Available', value: availability.available, color: '#059669' },
              { label: 'Busy', value: availability.busy, color: '#F97316' },
              { label: 'Offline', value: availability.offline, color: '#64748B' },
              { label: 'Suspended', value: availability.suspended, color: '#DC2626' },
            ].map((item) => {
              const total = availability.available + availability.busy + availability.offline + availability.suspended;
              const percentage = total ? (item.value / total) * 100 : 0;
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1.5"><span>{item.label}</span><span className="font-semibold">{item.value.toLocaleString()}</span></div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: item.color }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">Updated {lastUpdated.toLocaleTimeString()}</p>
    </AdminLayout>
  );
}