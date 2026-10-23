import { useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  UserCheck,
  UserX,
  Flag,
  RotateCw,
  Radio,
  Car,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { cn, formatDate } from '@/lib/utils';
import type { CustomerStatus, Customer } from '@/types';
import { useCustomers } from '@/hooks/useCustomers';
import { registerCustomer } from '@/services/registrationService';
import { toast } from 'sonner';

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

  // Action Modal State
  const [actionTarget, setActionTarget] = useState<{
    customer: Customer;
    action: 'suspend' | 'flag';
  } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [registrationForm, setRegistrationForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
  });

  const {
    customers,
    stats,
    isLoading,
    isLiveConnected,
    refetch,
    updateStatus,
  } = useCustomers({ search, status: statusFilter });

  const handleOpenActionModal = (customer: Customer, action: 'suspend' | 'flag') => {
    setActionTarget({ customer, action });
    setActionReason(
      action === 'suspend'
        ? 'Suspicious activity or policy violation'
        : 'Multiple failed payments / review required'
    );
  };

  const handleConfirmAction = async () => {
    if (!actionTarget) return;
    setIsSubmittingAction(true);
    try {
      await updateStatus(actionTarget.customer.id, actionTarget.action, actionReason);
      setActionTarget(null);
      setActionReason('');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleQuickReactivate = async (customer: Customer) => {
    await updateStatus(customer.id, 'reactivate');
  };

  const handleCreateCustomer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError('');
    setIsCreating(true);

    try {
      const result = await registerCustomer(registrationForm);
      toast.success(result.message);
      setIsCreateOpen(false);
      setRegistrationForm({ email: '', password: '', full_name: '', phone: '' });
      await refetch();
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Customer registration failed.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title">Customer Management</h1>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
                isLiveConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              )}
            >
              <Radio className={cn('w-3 h-3', isLiveConnected && 'animate-pulse text-emerald-600')} />
              {isLiveConnected ? 'Live Supabase' : 'Offline Preview'}
            </span>
          </div>
          <p className="page-subtitle">
            {stats.total.toLocaleString()} total customers registered on the platform
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="btn-secondary"
            title="Refresh customer data"
          >
            <RotateCw className={cn('w-4 h-4', isLoading && 'animate-spin text-primary')} />
            Refresh
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              setCreateError('');
              setIsCreateOpen(true);
            }}
          >
            <Plus className="w-4 h-4" /> Add Customer
          </button>
        </div>
      </div>

      {/* Stats Summary Badges */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', count: stats.total, color: 'text-foreground', bg: 'bg-white' },
          { label: 'Active', count: stats.active, color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
          { label: 'Pending', count: stats.pending, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
          { label: 'Suspended', count: stats.suspended, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
          { label: 'Flagged', count: stats.flagged, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
        ].map((s) => (
          <div
            key={s.label}
            onClick={() => setStatusFilter(s.label.toLowerCase() === 'total' ? 'all' : s.label.toLowerCase())}
            className={cn(
              'rounded-xl p-4 border transition-all cursor-pointer hover:shadow-sm',
              s.bg,
              statusFilter === (s.label.toLowerCase() === 'total' ? 'all' : s.label.toLowerCase()) &&
                'ring-2 ring-primary ring-offset-1'
            )}
          >
            <div className={cn('text-2xl font-bold', s.color)}>{s.count.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label} Customers</div>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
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
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="flagged">Flagged</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="section-card">
        <div className="section-card-header flex items-center justify-between">
          <div className="section-card-title">
            Customers ({customers.length}
            {stats.total > customers.length && ` of ${stats.total}`})
          </div>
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
                <th>Vehicles</th>
                <th>Total Jobs</th>
                <th>Total Spent</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                // Loading Skeleton Rows
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`skel-${i}`} className="animate-pulse">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted" />
                        <div className="space-y-1.5">
                          <div className="w-28 h-3.5 bg-muted rounded" />
                          <div className="w-36 h-2.5 bg-muted rounded" />
                        </div>
                      </div>
                    </td>
                    <td><div className="w-24 h-3 bg-muted rounded" /></td>
                    <td><div className="w-16 h-5 bg-muted rounded-full" /></td>
                    <td><div className="w-16 h-5 bg-muted rounded-full" /></td>
                    <td><div className="w-20 h-3 bg-muted rounded" /></td>
                    <td><div className="w-8 h-3 bg-muted rounded" /></td>
                    <td><div className="w-8 h-3 bg-muted rounded" /></td>
                    <td><div className="w-16 h-3 bg-muted rounded" /></td>
                    <td><div className="w-10 h-3 bg-muted rounded" /></td>
                    <td><div className="w-20 h-6 bg-muted rounded" /></td>
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-muted-foreground">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="font-medium">No customers found</p>
                    <p className="text-xs mt-1">Try adjusting your search query or status filter.</p>
                  </td>
                </tr>
              ) : (
                customers.map((customer) => {
                  const statusInfo = statusConfig[customer.status] || {
                    label: customer.status,
                    className: 'status-active',
                  };

                  return (
                    <tr
                      key={customer.id}
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => navigate(`/customers/${customer.id}`)}
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: 'hsl(var(--primary))' }}
                          >
                            {customer.name?.charAt(0)?.toUpperCase() || 'C'}
                          </div>
                          <div>
                            <div className="font-semibold text-sm">{customer.name}</div>
                            <div className="text-xs text-muted-foreground">{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-sm font-mono text-xs">{customer.phone}</td>
                      <td>
                        <span className={cn('status-badge', statusInfo.className)}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        <span
                          className={cn(
                            'status-badge',
                            customer.verificationStatus === 'verified' && 'status-verified',
                            customer.verificationStatus === 'pending' && 'status-pending',
                            customer.verificationStatus === 'suspended' && 'status-suspended',
                            customer.verificationStatus === 'under_review' && 'bg-purple-100 text-purple-700',
                            customer.verificationStatus === 'rejected' && 'status-suspended'
                          )}
                        >
                          {customer.verificationStatus?.replace('_', ' ') || 'verified'}
                        </span>
                      </td>
                      <td className="text-sm text-muted-foreground">
                        {formatDate(customer.registeredAt)}
                      </td>
                      <td className="text-sm">
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-muted/60">
                          <Car className="w-3 h-3 text-muted-foreground" />
                          {customer.vehicles?.length ?? 0}
                        </span>
                      </td>
                      <td className="text-sm font-medium">{customer.totalJobs ?? 0}</td>
                      <td className="text-sm font-medium">
                        ₦{(customer.totalSpent ?? 0).toLocaleString()}
                      </td>
                      <td className="text-sm">
                        {customer.rating > 0 ? (
                          <span className="flex items-center gap-1">
                            <span className="text-amber-500">★</span>
                            {customer.rating.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">N/A</span>
                        )}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1">
                          <button
                            className="p-1.5 rounded hover:bg-muted transition-colors"
                            title="View Customer Profile"
                            onClick={() => navigate(`/customers/${customer.id}`)}
                          >
                            <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>

                          {customer.status !== 'active' ? (
                            <button
                              className="p-1.5 rounded hover:bg-green-50 transition-colors"
                              title="Reactivate Customer"
                              onClick={() => handleQuickReactivate(customer)}
                            >
                              <UserCheck className="w-3.5 h-3.5 text-green-600" />
                            </button>
                          ) : (
                            <>
                              <button
                                className="p-1.5 rounded hover:bg-red-50 transition-colors"
                                title="Suspend Account"
                                onClick={() => handleOpenActionModal(customer, 'suspend')}
                              >
                                <UserX className="w-3.5 h-3.5 text-red-600" />
                              </button>
                              <button
                                className="p-1.5 rounded hover:bg-orange-50 transition-colors"
                                title="Flag Account"
                                onClick={() => handleOpenActionModal(customer, 'flag')}
                              >
                                <Flag className="w-3.5 h-3.5 text-orange-500" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-registration-title"
            className="bg-card border border-border rounded-xl max-w-lg w-full max-h-[calc(100vh-2rem)] overflow-y-auto p-6 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h2 id="customer-registration-title" className="font-semibold text-lg">Register Customer</h2>
                <p className="text-sm text-muted-foreground mt-1">An email verification code will be sent to the customer.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                disabled={isCreating}
                aria-label="Close customer registration"
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="py-4 space-y-4">
              {createError && (
                <div role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <div>
                <label htmlFor="customer-full-name" className="text-sm font-medium block mb-1">Full name</label>
                <input
                  id="customer-full-name"
                  required
                  autoComplete="name"
                  value={registrationForm.full_name}
                  onChange={(event) => setRegistrationForm((form) => ({ ...form, full_name: event.target.value }))}
                  className="input-field w-full"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="customer-email" className="text-sm font-medium block mb-1">Email</label>
                  <input
                    id="customer-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={registrationForm.email}
                    onChange={(event) => setRegistrationForm((form) => ({ ...form, email: event.target.value }))}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label htmlFor="customer-phone" className="text-sm font-medium block mb-1">Phone</label>
                  <input
                    id="customer-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={registrationForm.phone}
                    onChange={(event) => setRegistrationForm((form) => ({ ...form, phone: event.target.value }))}
                    className="input-field w-full"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="customer-password" className="text-sm font-medium block mb-1">Initial password</label>
                <input
                  id="customer-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={registrationForm.password}
                  onChange={(event) => setRegistrationForm((form) => ({ ...form, password: event.target.value }))}
                  className="input-field w-full"
                />
                <p className="text-xs text-muted-foreground mt-1">At least 6 characters. The customer must verify their email before signing in.</p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button type="button" onClick={() => setIsCreateOpen(false)} disabled={isCreating} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={isCreating} className="btn-primary inline-flex items-center gap-2">
                  {isCreating && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isCreating ? 'Registering...' : 'Register Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Action Dialog (Suspend or Flag) */}
      {actionTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                {actionTarget.action === 'suspend' ? (
                  <>
                    <UserX className="w-5 h-5 text-destructive" />
                    Suspend Customer Account
                  </>
                ) : (
                  <>
                    <Flag className="w-5 h-5 text-orange-500" />
                    Flag Customer Account
                  </>
                )}
              </h3>
              <button
                onClick={() => setActionTarget(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-sm text-muted-foreground">
                You are about to {actionTarget.action}{' '}
                <span className="font-semibold text-foreground">{actionTarget.customer.name}</span> (
                {actionTarget.customer.email}).
              </p>

              <div>
                <label className="text-xs font-medium text-foreground block mb-1">
                  Reason for {actionTarget.action}
                </label>
                <textarea
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="Provide an internal reason..."
                  rows={3}
                  className="input-field resize-none text-sm w-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
              <button
                onClick={() => setActionTarget(null)}
                disabled={isSubmittingAction}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={isSubmittingAction || !actionReason.trim()}
                className={actionTarget.action === 'suspend' ? 'btn-danger' : 'btn-primary'}
              >
                {isSubmittingAction ? 'Processing...' : `Confirm ${actionTarget.action}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
