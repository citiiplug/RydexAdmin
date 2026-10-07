import { useState } from 'react';
import { Search, Filter, Download, DollarSign, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_PAYMENTS, formatDateTime, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';

export default function Payments() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = MOCK_PAYMENTS.filter((p) => {
    const matchSearch = !search || p.transactionId.toLowerCase().includes(search.toLowerCase()) || p.customerName.toLowerCase().includes(search.toLowerCase()) || p.jobId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusColors: Record<string, string> = {
    completed: 'bg-green-100 text-green-700',
    held: 'bg-amber-100 text-amber-700',
    pending: 'bg-gray-100 text-gray-600',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-purple-100 text-purple-700',
    partial_refund: 'bg-indigo-100 text-indigo-700',
    disputed: 'bg-red-100 text-red-800',
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Complete financial transaction records</p>
        </div>
        <button className="btn-secondary"><Download className="w-4 h-4" /> Export</button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Gross Revenue (Month)', value: '₦47.2M', icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10', change: '+18% vs last month' },
          { label: 'Platform Revenue', value: '₦4.72M', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100', change: '10% commission' },
          { label: 'Held Funds', value: '₦2.84M', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', change: '234 transactions' },
          { label: 'Pending Disputes', value: '₦158K', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100', change: '29 active disputes' },
        ].map((kpi) => (
          <div key={kpi.label} className="section-card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">{kpi.label}</span>
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', kpi.bg)}>
                <kpi.icon className={cn('w-4 h-4', kpi.color)} />
              </div>
            </div>
            <div className={cn('text-2xl font-bold', kpi.color)}>{kpi.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{kpi.change}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by TX ID, customer, job..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto min-w-[140px]">
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="held">Held</option>
            <option value="pending">Pending</option>
            <option value="disputed">Disputed</option>
            <option value="refunded">Refunded</option>
          </select>
          <button className="btn-secondary"><Filter className="w-4 h-4" /> Filters</button>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Transactions ({filtered.length})</div>
          <button className="btn-secondary text-xs"><Download className="w-3.5 h-3.5" /> Export CSV</button>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Job ID</th>
                <th>Customer</th>
                <th>Provider</th>
                <th>Gross Amount</th>
                <th>Platform Fee</th>
                <th>Provider Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => (
                <tr key={payment.id} className="cursor-pointer">
                  <td className="font-mono text-xs font-semibold">{payment.transactionId}</td>
                  <td className="font-mono text-xs font-bold text-primary">{payment.jobId}</td>
                  <td className="text-sm">{payment.customerName}</td>
                  <td className="text-sm">{payment.providerName}</td>
                  <td className="text-sm font-semibold">{formatCurrency(payment.grossAmount)}</td>
                  <td className="text-sm text-destructive">{formatCurrency(payment.platformFee)}</td>
                  <td className="text-sm font-medium text-green-700">{formatCurrency(payment.providerAmount)}</td>
                  <td className="text-sm">{payment.paymentMethod}</td>
                  <td>
                    <span className={cn('status-badge', statusColors[payment.status] ?? 'bg-gray-100 text-gray-700')}>
                      {payment.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
