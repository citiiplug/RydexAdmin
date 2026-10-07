import { useState } from 'react';
import { Plus, Edit, Shield, UserX, Key } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_ADMINS, formatDateTime } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  operations_admin: 'Operations Admin',
  verification_admin: 'Verification Admin',
  finance_admin: 'Finance Admin',
  support_admin: 'Support Admin',
  content_admin: 'Content Admin',
  analytics_admin: 'Analytics Admin',
};

const roleColors: Record<string, string> = {
  super_admin: 'bg-red-100 text-red-700',
  operations_admin: 'bg-blue-100 text-blue-700',
  verification_admin: 'bg-green-100 text-green-700',
  finance_admin: 'bg-amber-100 text-amber-700',
  support_admin: 'bg-purple-100 text-purple-700',
  content_admin: 'bg-teal-100 text-teal-700',
  analytics_admin: 'bg-indigo-100 text-indigo-700',
};

export default function AdminUsers() {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Users</h1>
          <p className="page-subtitle">Manage administrator accounts and role-based permissions</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Admin User
        </button>
      </div>

      {/* Role Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { role: 'super_admin', count: 1, desc: 'Full platform access' },
          { role: 'operations_admin', count: 2, desc: 'Requests & jobs' },
          { role: 'finance_admin', count: 1, desc: 'Payments & refunds' },
          { role: 'support_admin', count: 2, desc: 'Customers & disputes' },
        ].map((r) => (
          <div key={r.role} className={cn('rounded-xl p-4 border', 'bg-white')}>
            <span className={cn('status-badge mb-2 block w-fit', roleColors[r.role])}>{roleLabels[r.role]}</span>
            <div className="text-xl font-bold">{r.count}</div>
            <div className="text-xs text-muted-foreground">{r.desc}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Admin Accounts ({MOCK_ADMINS.length})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_ADMINS.map((admin) => (
                <tr key={admin.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: 'hsl(var(--primary))' }}>
                        {admin.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{admin.name}</div>
                        <div className="text-xs text-muted-foreground">{admin.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={cn('status-badge', roleColors[admin.role])}>{roleLabels[admin.role]}</span>
                  </td>
                  <td>
                    <span className={cn('status-badge', admin.isActive ? 'status-active' : 'bg-gray-100 text-gray-600')}>
                      {admin.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-xs text-muted-foreground">{admin.lastLogin ? formatDateTime(admin.lastLogin) : 'Never'}</td>
                  <td className="text-xs text-muted-foreground">{admin.createdAt.split('T')[0]}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => toast.success(`Editing ${admin.name}`)} className="p-1.5 rounded hover:bg-muted" title="Edit">
                        <Edit className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      <button onClick={() => toast.success(`Permissions updated for ${admin.name}`)} className="p-1.5 rounded hover:bg-blue-50" title="Permissions">
                        <Shield className="w-3.5 h-3.5 text-blue-600" />
                      </button>
                      <button onClick={() => toast.success(`Password reset email sent to ${admin.email}`)} className="p-1.5 rounded hover:bg-amber-50" title="Reset Password">
                        <Key className="w-3.5 h-3.5 text-amber-600" />
                      </button>
                      {admin.role !== 'super_admin' && (
                        <button onClick={() => toast.warning(`${admin.name} account deactivated`)} className="p-1.5 rounded hover:bg-red-50" title="Deactivate">
                          <UserX className="w-3.5 h-3.5 text-red-600" />
                        </button>
                      )}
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
