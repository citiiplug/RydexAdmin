import { useState } from 'react';
import {
  Plus, Edit, Shield, UserX, UserCheck, Key, Loader2,
  AlertCircle, X, Check, Search, RefreshCw
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminLayout from '@/components/layout/AdminLayout';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { FunctionsHttpError } from '@supabase/supabase-js';
import type { AdminRole } from '@/lib/supabase';

const ROLES: AdminRole[] = [
  'super_admin', 'operations_admin', 'verification_admin',
  'finance_admin', 'support_admin', 'content_admin', 'analytics_admin',
];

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

interface AdminRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  last_login: string | null;
  created_at: string;
}

function formatDateTime(dt: string | null) {
  if (!dt) return 'Never';
  return new Date(dt).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ── Add Admin Modal ──────────────────────────────────────────────
function AddAdminModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'support_admin' as AdminRole });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.role) {
      setError('All fields are required.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    setSubmitting(true);

    const { data, error: fnError } = await supabase.functions.invoke('create-admin', {
      body: form,
    });

    if (fnError) {
      let msg = fnError.message;
      if (fnError instanceof FunctionsHttpError) {
        try {
          const text = await fnError.context?.text();
          const parsed = text ? JSON.parse(text) : null;
          msg = parsed?.error ?? text ?? msg;
        } catch {
          // keep original message
        }
      }
      setError(msg);
      setSubmitting(false);
      return;
    }

    toast.success(`Admin account created for ${form.name}`);
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl shadow-2xl" style={{ background: 'hsl(220 25% 12%)', border: '1px solid hsl(220 25% 20%)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'hsl(220 25% 18%)' }}>
          <div>
            <h3 className="font-bold text-white">Create Admin Account</h3>
            <p className="text-xs mt-0.5" style={{ color: 'hsl(220 10% 50%)' }}>New admin will be able to sign in immediately</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors" style={{ color: 'hsl(220 10% 50%)' }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: 'hsl(0 84% 60% / 0.1)', border: '1px solid hsl(0 84% 60% / 0.3)' }}>
              <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {[
            { key: 'name', label: 'Full Name', type: 'text', placeholder: 'e.g. Amara Okafor' },
            { key: 'email', label: 'Email Address', type: 'email', placeholder: 'admin@rydex.ng' },
            { key: 'password', label: 'Temporary Password', type: 'password', placeholder: 'Min. 8 characters' },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-white mb-1.5">{label}</label>
              <input
                type={type}
                value={form[key as keyof typeof form]}
                onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full px-3 py-2.5 text-sm rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors"
                style={{ background: 'hsl(220 30% 8%)', border: '1px solid hsl(220 25% 22%)' }}
                onFocus={(e) => (e.target.style.borderColor = 'hsl(var(--primary))')}
                onBlur={(e) => (e.target.style.borderColor = 'hsl(220 25% 22%)')}
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-white mb-1.5">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as AdminRole }))}
              className="w-full px-3 py-2.5 text-sm rounded-lg text-white focus:outline-none transition-colors"
              style={{ background: 'hsl(220 30% 8%)', border: '1px solid hsl(220 25% 22%)' }}
            >
              {ROLES.filter((r) => r !== 'super_admin').map((r) => (
                <option key={r} value={r}>{roleLabels[r]}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ background: 'hsl(220 25% 18%)', color: 'hsl(220 10% 70%)' }}>
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60 transition-opacity"
              style={{ background: 'hsl(var(--primary))' }}>
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Creating…' : 'Create Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Edit Role Modal ──────────────────────────────────────────────
function EditRoleModal({ admin, onClose }: { admin: AdminRecord; onClose: () => void }) {
  const [role, setRole] = useState<AdminRole>(admin.role);
  const [submitting, setSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const handleSave = async () => {
    setSubmitting(true);
    const { error } = await supabase
      .from('admin_users')
      .update({ role })
      .eq('id', admin.id);

    if (error) {
      toast.error(`Failed to update role: ${error.message}`);
    } else {
      // Log the action
      await supabase.from('audit_logs').insert({
        admin_name: 'Super Admin',
        admin_role: 'super_admin',
        action: 'UPDATE_ADMIN_ROLE',
        entity: 'admin_users',
        entity_id: admin.id,
        details: `Changed role of ${admin.name} (${admin.email}) to ${roleLabels[role]}`,
        outcome: 'success',
      });
      toast.success(`Role updated to ${roleLabels[role]}`);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      onClose();
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl shadow-2xl p-6" style={{ background: 'hsl(220 25% 12%)', border: '1px solid hsl(220 25% 20%)' }}>
        <h3 className="font-bold text-white mb-1">Edit Role</h3>
        <p className="text-xs mb-4" style={{ color: 'hsl(220 10% 50%)' }}>{admin.name} — {admin.email}</p>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value as AdminRole)}
          className="w-full px-3 py-2.5 text-sm rounded-lg text-white mb-4 focus:outline-none"
          style={{ background: 'hsl(220 30% 8%)', border: '1px solid hsl(220 25% 22%)' }}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>{roleLabels[r]}</option>
          ))}
        </select>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg text-sm font-semibold"
            style={{ background: 'hsl(220 25% 18%)', color: 'hsl(220 10% 70%)' }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={submitting || role === admin.role}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
            style={{ background: 'hsl(var(--primary))' }}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────
export default function AdminUsers() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminRecord | null>(null);
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isSuperAdmin = user?.role === 'super_admin';

  const { data: admins = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as AdminRecord[];
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active, name }: { id: string; is_active: boolean; name: string }) => {
      const { error } = await supabase
        .from('admin_users')
        .update({ is_active })
        .eq('id', id);
      if (error) throw error;

      await supabase.from('audit_logs').insert({
        admin_name: user?.name ?? 'Super Admin',
        admin_role: 'super_admin',
        action: is_active ? 'ACTIVATE_ADMIN' : 'DEACTIVATE_ADMIN',
        entity: 'admin_users',
        entity_id: id,
        details: `${is_active ? 'Activated' : 'Deactivated'} admin account: ${name}`,
        outcome: 'success',
      });
    },
    onSuccess: (_, { is_active, name }) => {
      toast.success(`${name} account ${is_active ? 'activated' : 'deactivated'}`);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const sendResetMutation = useMutation({
    mutationFn: async (email: string) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    },
    onSuccess: (_, email) => toast.success(`Password reset email sent to ${email}`),
    onError: (err: Error) => toast.error(err.message),
  });

  const filtered = admins.filter(
    (a) => !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleCounts = ROLES.reduce((acc, r) => {
    acc[r] = admins.filter((a) => a.role === r).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <AdminLayout>
      {showAddModal && <AddAdminModal onClose={() => setShowAddModal(false)} />}
      {editingAdmin && <EditRoleModal admin={editingAdmin} onClose={() => setEditingAdmin(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Users</h1>
          <p className="page-subtitle">Manage administrator accounts and role-based permissions</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => refetch()} className="btn-secondary">
            <RefreshCw className="w-4 h-4" />
          </button>
          {isSuperAdmin && (
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> Add Admin User
            </button>
          )}
        </div>
      </div>

      {/* Role Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { role: 'super_admin', desc: 'Full platform access' },
          { role: 'operations_admin', desc: 'Requests & jobs' },
          { role: 'finance_admin', desc: 'Payments & refunds' },
          { role: 'support_admin', desc: 'Customers & disputes' },
        ].map((r) => (
          <div key={r.role} className="rounded-xl p-4 border bg-white border-border">
            <span className={cn('status-badge mb-2 block w-fit', roleColors[r.role])}>{roleLabels[r.role]}</span>
            <div className="text-xl font-bold">{isLoading ? '–' : roleCounts[r.role] ?? 0}</div>
            <div className="text-xs text-muted-foreground">{r.desc}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="section-card mb-6 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admins by name or email…"
            className="input-field pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">
            Admin Accounts ({isLoading ? '…' : filtered.length})
          </div>
          {!isSuperAdmin && (
            <span className="text-xs text-muted-foreground">Read-only view</span>
          )}
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading admin accounts…</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-8 h-8 text-destructive mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Failed to load admin users. Please check your permissions.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Admin</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Created</th>
                  {isSuperAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((admin) => (
                  <tr key={admin.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ background: 'hsl(var(--primary))' }}>
                          {admin.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-sm flex items-center gap-1.5">
                            {admin.name}
                            {admin.id === user?.id && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">You</span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{admin.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={cn('status-badge', roleColors[admin.role])}>
                        {roleLabels[admin.role]}
                      </span>
                    </td>
                    <td>
                      <span className={cn('status-badge', admin.is_active ? 'status-active' : 'bg-gray-100 text-gray-600')}>
                        {admin.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-xs text-muted-foreground">{formatDateTime(admin.last_login)}</td>
                    <td className="text-xs text-muted-foreground">{new Date(admin.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    {isSuperAdmin && (
                      <td>
                        <div className="flex items-center gap-1">
                          {admin.id !== user?.id && (
                            <>
                              <button
                                onClick={() => setEditingAdmin(admin)}
                                className="p-1.5 rounded hover:bg-muted transition-colors"
                                title="Edit role"
                              >
                                <Edit className="w-3.5 h-3.5 text-muted-foreground" />
                              </button>
                              <button
                                onClick={() => sendResetMutation.mutate(admin.email)}
                                disabled={sendResetMutation.isPending}
                                className="p-1.5 rounded hover:bg-amber-50 transition-colors"
                                title="Send password reset"
                              >
                                <Key className="w-3.5 h-3.5 text-amber-600" />
                              </button>
                              {admin.is_active ? (
                                <button
                                  onClick={() => toggleActiveMutation.mutate({ id: admin.id, is_active: false, name: admin.name })}
                                  disabled={toggleActiveMutation.isPending}
                                  className="p-1.5 rounded hover:bg-red-50 transition-colors"
                                  title="Deactivate account"
                                >
                                  <UserX className="w-3.5 h-3.5 text-red-600" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => toggleActiveMutation.mutate({ id: admin.id, is_active: true, name: admin.name })}
                                  disabled={toggleActiveMutation.isPending}
                                  className="p-1.5 rounded hover:bg-green-50 transition-colors"
                                  title="Activate account"
                                >
                                  <UserCheck className="w-3.5 h-3.5 text-green-600" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="py-16 text-center">
                <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-muted-foreground font-medium">No admin accounts found</p>
                {isSuperAdmin && (
                  <button onClick={() => setShowAddModal(true)} className="btn-primary mt-4 mx-auto">
                    <Plus className="w-4 h-4" /> Create First Admin
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
