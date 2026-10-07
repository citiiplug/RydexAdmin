import { useState } from 'react';
import { Search, Filter, Plus, Eye, MoreHorizontal, UserCheck, UserX, Flag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_CUSTOMERS, formatDate } from '@/data/mockData';
import { cn } from '@/lib/utils';
import type { CustomerStatus } from '@/types';

const statusConfig: Record<CustomerStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'status-active' },
  pending: { label: 'Pending', className: 'status-pending' },
  suspended: { label: 'Suspended', className: 'status-suspended' },
  flagged: { label: 'Flagged', className: 'status-badge bg-orange-100 text-orange-700' },
  rejected: { label: 'Rejected', className: 'status-suspended' },
};

export default function CustomerList() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const navigate = useNavigate();

  const filtered = MOCK_CUSTOMERS.filter((c) => {
    const matchesSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Management</h1>
          <p className="page-subtitle">{MOCK_CUSTOMERS.length.toLocaleString()} total customers registered on the platform</p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', count: 12847, color: 'text-foreground', bg: 'bg-white' },
          { label: 'Active', count: 11234, color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
          { label: 'Pending', count: 143, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Suspended', count: 289, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
          { label: 'Flagged', count: 42, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
        ].map((s) => (
          <div key={s.label} className={cn('rounded-xl p-4 border', s.bg)}>
            <div className={cn('text-2xl font-bold', s.color)}>{s.count.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label} Customers</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[140px]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="flagged">Flagged</option>
            <option value="rejected">Rejected</option>
          </select>
          <button className="btn-secondary">
            <Filter className="w-4 h-4" /> More Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Customers ({filtered.length})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Verification</th>
                <th>Registered</th>
                <th>Total Jobs</th>
                <th>Total Spent</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => {
                const statusInfo = statusConfig[customer.status];
                return (
                  <tr
                    key={customer.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/customers/${customer.id}`)}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: 'hsl(var(--primary))' }}>
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{customer.name}</div>
                          <div className="text-xs text-muted-foreground">{customer.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{customer.phone}</td>
                    <td>
                      <span className={cn('status-badge', statusInfo.className)}>{statusInfo.label}</span>
                    </td>
                    <td>
                      <span className={cn('status-badge',
                        customer.verificationStatus === 'verified' && 'status-verified',
                        customer.verificationStatus === 'pending' && 'status-pending',
                        customer.verificationStatus === 'suspended' && 'status-suspended',
                        customer.verificationStatus === 'under_review' && 'bg-purple-100 text-purple-700',
                        customer.verificationStatus === 'rejected' && 'status-suspended',
                      )}>
                        {customer.verificationStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="text-sm text-muted-foreground">{formatDate(customer.registeredAt)}</td>
                    <td className="text-sm font-medium">{customer.totalJobs}</td>
                    <td className="text-sm font-medium">₦{customer.totalSpent.toLocaleString()}</td>
                    <td className="text-sm">
                      {customer.rating > 0 ? (
                        <span className="flex items-center gap-1">
                          <span className="text-amber-500">★</span>
                          {customer.rating.toFixed(1)}
                        </span>
                      ) : <span className="text-muted-foreground text-xs">N/A</span>}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 rounded hover:bg-muted transition-colors" title="View" onClick={() => navigate(`/customers/${customer.id}`)}>
                          <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button className="p-1.5 rounded hover:bg-green-50 transition-colors" title="Approve">
                          <UserCheck className="w-3.5 h-3.5 text-green-600" />
                        </button>
                        <button className="p-1.5 rounded hover:bg-red-50 transition-colors" title="Suspend">
                          <UserX className="w-3.5 h-3.5 text-red-600" />
                        </button>
                        <button className="p-1.5 rounded hover:bg-orange-50 transition-colors" title="Flag">
                          <Flag className="w-3.5 h-3.5 text-orange-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
