import { useState } from 'react';
import { Search, Filter, Eye, UserCheck, UserX, ShieldCheck, Star, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_PROVIDERS } from '@/data/mockData';
import { cn } from '@/lib/utils';

export default function ProviderList() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  const filtered = MOCK_PROVIDERS.filter((p) => {
    const matchesSearch =
      !search ||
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
        <button className="btn-primary">
          <Plus className="w-4 h-4" /> Add Provider
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', count: 3421, bg: 'bg-white border-border' },
          { label: 'Verified', count: 2987, bg: 'bg-green-50 border-green-200', color: 'text-green-700' },
          { label: 'Pending', count: 67, bg: 'bg-amber-50 border-amber-200', color: 'text-amber-700' },
          { label: 'Suspended', count: 45, bg: 'bg-red-50 border-red-200', color: 'text-red-700' },
          { label: 'Online Now', count: 892, bg: 'bg-blue-50 border-blue-200', color: 'text-blue-700' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-4 border', s.bg)}>
            <div className={cn('text-2xl font-bold tabular-nums', s.color ?? 'text-foreground')}>
              {s.count.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">{s.label} Providers</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search providers by name, email, phone..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[150px]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="offline">Offline</option>
          </select>
          <button className="btn-secondary">
            <Filter className="w-4 h-4" /> More Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Providers ({filtered.length.toLocaleString()})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-muted/60">
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[180px]">
                  Provider
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[90px]">
                  Status
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[110px]">
                  Verification
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[170px]">
                  Specialties
                </th>
                <th className="text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[80px]">
                  Jobs
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[75px]">
                  Rating
                </th>
                <th className="text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[90px]">
                  Earnings
                </th>
                <th className="text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[60px]">
                  Online
                </th>
                <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-4 py-3 whitespace-nowrap min-w-[100px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((provider) => (
                <tr
                  key={provider.id}
                  className="cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => navigate(`/providers/${provider.id}`)}
                >
                  {/* Provider */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold bg-purple-600 flex-shrink-0">
                        {provider.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-foreground leading-tight">{provider.name}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[140px] mt-0.5">
                          {provider.businessName ?? provider.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'status-badge whitespace-nowrap',
                        provider.status === 'active' && 'status-active',
                        provider.status === 'pending' && 'status-pending',
                        provider.status === 'suspended' && 'status-suspended',
                        provider.status === 'offline' && 'bg-gray-100 text-gray-600',
                        provider.status === 'busy' && 'bg-orange-100 text-orange-700',
                        provider.status === 'available' && 'status-active',
                      )}
                    >
                      {provider.status.charAt(0).toUpperCase() + provider.status.slice(1)}
                    </span>
                  </td>

                  {/* Verification */}
                  <td className="px-4 py-3">
                    {provider.verificationStatus === 'verified' ? (
                      <span className="status-badge status-verified whitespace-nowrap inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 flex-shrink-0" /> Verified
                      </span>
                    ) : (
                      <span
                        className={cn(
                          'status-badge whitespace-nowrap',
                          provider.verificationStatus === 'pending' && 'status-pending',
                          provider.verificationStatus === 'suspended' && 'status-suspended',
                          provider.verificationStatus === 'under_review' && 'bg-purple-100 text-purple-700',
                          provider.verificationStatus === 'rejected' && 'bg-red-100 text-red-700',
                          provider.verificationStatus === 'expired' && 'bg-orange-100 text-orange-700',
                        )}
                      >
                        {provider.verificationStatus
                          .replace(/_/g, ' ')
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                    )}
                  </td>

                  {/* Specialties */}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {provider.specialties.slice(0, 2).map((s) => (
                        <span
                          key={s}
                          className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium whitespace-nowrap"
                        >
                          {s}
                        </span>
                      ))}
                      {provider.specialties.length > 2 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                          +{provider.specialties.length - 2}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Jobs */}
                  <td className="px-4 py-3 text-right">
                    <div className="text-sm font-semibold text-foreground tabular-nums">
                      {provider.completedJobs.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-muted-foreground tabular-nums">
                      {provider.totalJobs.toLocaleString()} total
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="px-4 py-3">
                    {provider.rating > 0 ? (
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
                        <span className="text-sm font-semibold tabular-nums">{provider.rating.toFixed(1)}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">N/A</span>
                    )}
                  </td>

                  {/* Earnings */}
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {provider.totalEarnings > 0
                        ? `₦${(provider.totalEarnings / 1_000_000).toFixed(1)}M`
                        : '—'}
                    </span>
                  </td>

                  {/* Online indicator */}
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center">
                      <span
                        className={cn(
                          'w-2.5 h-2.5 rounded-full',
                          provider.isOnline
                            ? 'bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]'
                            : 'bg-gray-300'
                        )}
                      />
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <button
                        className="p-1.5 rounded-md hover:bg-muted transition-colors"
                        title="View profile"
                        onClick={() => navigate(`/providers/${provider.id}`)}
                      >
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      <button
                        className="p-1.5 rounded-md hover:bg-green-50 transition-colors"
                        title="Approve provider"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-green-600" />
                      </button>
                      <button
                        className="p-1.5 rounded-md hover:bg-red-50 transition-colors"
                        title="Suspend provider"
                      >
                        <UserX className="w-3.5 h-3.5 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">No providers match your search</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or search term</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
