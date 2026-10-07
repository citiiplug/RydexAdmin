import AdminLayout from '@/components/layout/AdminLayout';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { formatCurrency } from '@/data/mockData';

const monthlyData = [
  { month: 'Apr', customers: 980, providers: 120, jobs: 3240, revenue: 28400000 },
  { month: 'May', customers: 1120, providers: 145, jobs: 3680, revenue: 31200000 },
  { month: 'Jun', customers: 1340, providers: 167, jobs: 4120, revenue: 35600000 },
  { month: 'Jul', customers: 1580, providers: 189, jobs: 4560, revenue: 38900000 },
  { month: 'Aug', customers: 1820, providers: 212, jobs: 4890, revenue: 42100000 },
  { month: 'Sep', customers: 2150, providers: 238, jobs: 5210, revenue: 44800000 },
  { month: 'Oct', customers: 2480, providers: 261, jobs: 5480, revenue: 47200000 },
];

const providerPerformance = [
  { name: 'John Okafor', jobs: 342, rating: 4.9, earnings: 8420000 },
  { name: 'Emeka Nwosu', jobs: 218, rating: 4.7, earnings: 5340000 },
  { name: 'Uche Abia', jobs: 156, rating: 4.8, earnings: 7820000 },
  { name: 'Chike Obioma', jobs: 134, rating: 4.6, earnings: 4230000 },
  { name: 'Kemi Adeyemi', jobs: 89, rating: 3.1, earnings: 1890000 },
];

const serviceData = [
  { type: 'Quick Repair', count: 3182, pct: 58 },
  { type: 'Towing', count: 1208, pct: 22 },
  { type: 'Not Sure', count: 823, pct: 15 },
  { type: 'Emergency', count: 275, pct: 5 },
];

const locationData = [
  { city: 'Lagos Island', jobs: 1823 },
  { city: 'Victoria Island', jobs: 1245 },
  { city: 'Ikeja', jobs: 987 },
  { city: 'Lekki', jobs: 876 },
  { city: 'Surulere', jobs: 654 },
  { city: 'Yaba', jobs: 543 },
  { city: 'Abuja', jobs: 498 },
];

const COLORS = ['#F59E0B', '#3B82F6', '#8B5CF6', '#EF4444', '#22C55E'];

export default function Analytics() {
  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Business intelligence and performance metrics</p>
        </div>
        <div className="flex gap-2">
          <select className="input-field w-auto">
            <option>Last 7 Months</option>
            <option>Last 30 Days</option>
            <option>Last Quarter</option>
          </select>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Gross Transaction Value', value: '₦276M', change: '+18%', positive: true },
          { label: 'Platform Revenue', value: '₦27.6M', change: '+18%', positive: true },
          { label: 'Provider Payouts', value: '₦248.4M', change: '+17%', positive: true },
          { label: 'Avg Transaction Value', value: '₦50,300', change: '+3%', positive: true },
        ].map((kpi) => (
          <div key={kpi.label} className="section-card p-5">
            <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-2">{kpi.label}</div>
            <div className="text-2xl font-bold">{kpi.value}</div>
            <div className={`text-xs font-medium mt-1 ${kpi.positive ? 'text-green-600' : 'text-red-600'}`}>{kpi.change} vs previous period</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">New Customers & Providers</div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="customers" fill="#3B82F6" radius={[3, 3, 0, 0]} name="Customers" />
                <Bar dataKey="providers" fill="#8B5CF6" radius={[3, 3, 0, 0]} name="Providers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Jobs Completed (Monthly)</div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="jobsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="jobs" stroke="#22C55E" fill="url(#jobsGrad)" strokeWidth={2} name="Jobs" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Service Type Distribution</div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={serviceData} dataKey="count" cx="50%" cy="50%" outerRadius={70} label={({ pct }) => `${pct}%`} labelLine={false}>
                  {serviceData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {serviceData.map((item, i) => (
                <div key={item.type} className="flex justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                    <span className="text-muted-foreground">{item.type}</span>
                  </div>
                  <span className="font-semibold">{item.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Top Locations</div>
          </div>
          <div className="p-6 space-y-3">
            {locationData.map((loc, i) => (
              <div key={loc.city}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">{loc.city}</span>
                  <span className="text-muted-foreground">{loc.jobs} jobs</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(loc.jobs / locationData[0].jobs) * 100}%`, background: 'hsl(var(--primary))' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Provider Performance</div>
          </div>
          <div className="overflow-hidden">
            <table className="data-table text-xs">
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Jobs</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {providerPerformance.map((p) => (
                  <tr key={p.name}>
                    <td className="font-medium">{p.name}</td>
                    <td>{p.jobs}</td>
                    <td>
                      <span className={`font-bold ${p.rating >= 4.5 ? 'text-green-600' : p.rating >= 4 ? 'text-amber-600' : 'text-red-600'}`}>
                        ★ {p.rating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Operational Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Response Time', value: '3.2 min', desc: 'Customer to provider match' },
          { label: 'Avg Arrival Time', value: '21 min', desc: 'Provider to customer location' },
          { label: 'Completion Rate', value: '93.4%', desc: 'Jobs completed vs requested' },
          { label: 'Dispute Rate', value: '1.6%', desc: 'Disputes vs completed jobs' },
        ].map((m) => (
          <div key={m.label} className="section-card p-5 text-center">
            <div className="text-3xl font-bold text-primary mb-1">{m.value}</div>
            <div className="text-sm font-semibold">{m.label}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{m.desc}</div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
