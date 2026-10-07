import { useState } from 'react';
import { Search, Filter, Eye, UserCheck, UserX, ShieldCheck, Star, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_PROVIDERS, formatDate } from '@/data/mockData';
import { cn } from '@/lib/utils';

export default function ProviderList() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  const filtered = MOCK_PROVIDERS.filter((p) => {
    const matchesSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search) ||
      (p.businessName ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Providers</h1>
          <p className="page-subtitle">Manage all registered automotive service providers</p>
        </div>
        <button className="btn-primary"><Plus className="w-4 h-4" /> Add Provider</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', count: 3421, bg: 'bg-white' },
          { label: 'Verified', count: 2987, bg: 'bg-green-50 border-green-200', color: 'text-green-700' },
          { label: 'Pending', count: 67, bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' },
          { label: 'Suspended', count: 45, bg: 'bg-red-50 border-red-200', color: 'text-red-700' },
          { label: 'Online Now', count: 892, bg: 'bg-blue-50 border-blue-200', color: 'text-blue-700' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-4 border', s.bg)}>
            <div className={cn('text-2xl font-bold', s.color ?? 'text-foreground')}>{s.count.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label} Providers</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search providers..." className="input-field pl-9" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto min-w-[140px]">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="offline">Offline</option>
          </select>
          <button className="btn-secondary"><Filter className="w-4 h-4" /> Filters</button>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Providers ({filtered.length})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Status</th>
                <th>Verification</th>
                <th>Specialties</th>
                <th>Jobs</th>
                <th>Rating</th>
                <th>Earnings</th>
                <th>Online</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((provider) => (
                <tr key={provider.id} className="cursor-pointer" onClick={() => navigate(`/providers/${provider.id}`)}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold bg-purple-600">
                        {provider.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{provider.name}</div>
                        <div className="text-xs text-muted-foreground">{provider.businessName ?? provider.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={cn('status-badge',
                      provider.status === 'active' && 'status-active',
                      provider.status === 'pending' && 'status-pending',
                      provider.status === 'suspended' && 'status-suspended',
                      provider.status === 'offline' && 'bg-gray-100 text-gray-600',
                    )}>
                      {provider.status}
                    </span>
                  </td>
                  <td>
                    {provider.verificationStatus === 'verified' ? (
                      <span className="status-badge status-verified flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </span>
                    ) : (
                      <span className={cn('status-badge',
                        provider.verificationStatus === 'pending' && 'status-pending',
                        provider.verificationStatus === 'suspended' && 'status-suspended',
                        provider.verificationStatus === 'under_review' && 'bg-purple-100 text-purple-700',
                      )}>
                        {provider.verificationStatus.replace('_', ' ')}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {provider.specialties.slice(0, 2).map((s) => (
                        <span key={s} className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">{s}</span>
                      ))}
                      {provider.specialties.length > 2 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">+{provider.specialties.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="text-sm font-medium">{provider.completedJobs}</div>
                    <div className="text-[10px] text-muted-foreground">{provider.totalJobs} total</div>
                  </td>
                  <td>
                    {provider.rating > 0 ? (
                      <span className="flex items-center gap-1 text-sm">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {provider.rating.toFixed(1)}
                      </span>
                    ) : <span className="text-xs text-muted-foreground">N/A</span>}
                  </td>
                  <td className="text-sm font-medium">
                    {provider.totalEarnings > 0 ? `₦${(provider.totalEarnings / 1000000).toFixed(1)}M` : '-'}
                  </td>
                  <td>
                    <div className={cn('w-2.5 h-2.5 rounded-full', provider.isOnline ? 'bg-green-500' : 'bg-gray-300')} />
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 rounded hover:bg-muted" title="View" onClick={() => navigate(`/providers/${provider.id}`)}>
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      <button className="p-1.5 rounded hover:bg-green-50" title="Approve">
                        <UserCheck className="w-3.5 h-3.5 text-green-600" />
                      </button>
                      <button className="p-1.5 rounded hover:bg-red-50" title="Suspend">
                        <UserX className="w-3.5 h-3.5 text-red-600" />
                      </button>
                    </div>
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
