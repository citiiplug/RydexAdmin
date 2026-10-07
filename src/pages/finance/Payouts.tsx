import { useState } from 'react';
import { Search, CheckCircle, Download, Wallet } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { formatDateTime, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const MOCK_PAYOUTS = [
  { id: 'po-001', provider: 'John Okafor', jobId: 'RXD-10504', gross: 85000, commission: 8500, net: 76500, status: 'available', method: 'Bank Transfer', bank: 'GTBank ****4421', createdAt: '2026-10-06T09:25:00Z' },
  { id: 'po-002', provider: 'Emeka Nwosu', jobId: 'RXD-10502', gross: 15000, commission: 1500, net: 13500, status: 'pending', method: 'Bank Transfer', bank: 'First Bank ****2234', createdAt: '2026-10-06T09:35:00Z' },
  { id: 'po-003', provider: 'Chike Obioma', jobId: 'RXD-10499', gross: 62000, commission: 6200, net: 55800, status: 'paid', method: 'Bank Transfer', bank: 'UBA ****8892', createdAt: '2026-10-05T18:00:00Z' },
  { id: 'po-004', provider: 'Uche Abia', jobId: 'RXD-10490', gross: 95000, commission: 9500, net: 85500, status: 'processing', method: 'Bank Transfer', bank: 'Zenith ****3317', createdAt: '2026-10-05T14:00:00Z' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  available: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  paid: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  reversed: 'bg-gray-100 text-gray-600',
};

export default function Payouts() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = MOCK_PAYOUTS.filter((p) => {
    const matchSearch = !search || p.provider.toLowerCase().includes(search.toLowerCase()) || p.jobId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Provider Payouts</h1>
          <p className="page-subtitle">Manage and process provider earnings settlements</p>
        </div>
        <button className="btn-secondary"><Download className="w-4 h-4" /> Export</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Payouts (Month)', value: '₦38.6M', color: 'text-foreground', bg: 'bg-white' },
          { label: 'Available for Payout', value: '₦4.2M', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
          { label: 'Processing', value: '₦1.8M', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
          { label: 'Pending (Held)', value: '₦2.84M', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-4 border', s.bg)}>
            <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search provider, job ID..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="available">Available</option>
            <option value="processing">Processing</option>
            <option value="paid">Paid</option>
          </select>
        </div>
      </div>

      <div className="section-card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Job ID</th>
                <th>Gross Amount</th>
                <th>Commission (10%)</th>
                <th>Net Payout</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(filtered.length > 0 ? filtered : MOCK_PAYOUTS).map((payout) => (
                <tr key={payout.id}>
                  <td className="font-semibold text-sm">{payout.provider}</td>
                  <td className="font-mono text-xs font-bold text-primary">{payout.jobId}</td>
                  <td className="text-sm">{formatCurrency(payout.gross)}</td>
                  <td className="text-sm text-destructive">-{formatCurrency(payout.commission)}</td>
                  <td className="text-sm font-bold text-green-700">{formatCurrency(payout.net)}</td>
                  <td>
                    <div className="text-xs">
                      <div className="flex items-center gap-1"><Wallet className="w-3 h-3" /> {payout.method}</div>
                      <div className="text-muted-foreground">{payout.bank}</div>
                    </div>
                  </td>
                  <td><span className={cn('status-badge', statusColors[payout.status])}>{payout.status}</span></td>
                  <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(payout.createdAt)}</td>
                  <td>
                    {payout.status === 'available' && (
                      <button onClick={() => toast.success(`Payout initiated for ${payout.provider}`)} className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-green-100 text-green-700 hover:bg-green-200 transition-colors font-semibold">
                        <CheckCircle className="w-3.5 h-3.5" /> Process
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
