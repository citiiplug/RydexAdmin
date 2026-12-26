import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ScrollText, Loader2, AlertCircle } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { supabase } from '@/lib/supabase';
import { cn, formatDateTime } from '@/lib/utils';
import { ADMIN_ROLE_LABELS, ADMIN_ROLE_COLORS } from '@/lib/constants';

const roleLabels = ADMIN_ROLE_LABELS as Record<string, string>;
const roleColors = ADMIN_ROLE_COLORS as Record<string, string>;

interface AuditRecord {
  id: string;
  admin_name: string | null;
  admin_role: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  details: string | null;
  ip_address: string | null;
  created_at: string;
  outcome: 'success' | 'failed' | 'pending' | null;
}

export default function AuditLog() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const { data: logs = [], isLoading, error } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => {
      const { data, error: queryError } = await supabase
        .from('audit_logs')
        .select('id, admin_name, admin_role, action, entity, entity_id, details, ip_address, created_at, outcome')
        .order('created_at', { ascending: false })
        .limit(500);
      if (queryError) throw queryError;
      return (data ?? []) as AuditRecord[];
    },
    refetchInterval: 60000,
  });

  const filtered = logs.filter((log) => {
    const terms = [log.action, log.admin_name ?? '', log.entity_id ?? '', log.details ?? ''];
    const matchSearch = !search || terms.some((term) => term.toLowerCase().includes(search.toLowerCase()));
    return matchSearch && (roleFilter === 'all' || log.admin_role === roleFilter);
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Log</h1>
          <p className="page-subtitle">Administrative activity recorded by the backend</p>
        </div>
      </div>

      <div className="section-card mb-4 p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
        <ScrollText className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">Audit history is read-only. This view loads the 500 most recent records.</p>
      </div>

      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search action, admin, entity ID..." className="input-field pl-9" />
          </div>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="input-field w-auto min-w-[180px]">
            <option value="all">All Roles</option>
            {Object.entries(roleLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
      </div>

      <div className="section-card">
        <div className="section-card-header"><div className="section-card-title">Audit Records ({filtered.length})</div></div>
        {isLoading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-destructive"><AlertCircle className="w-5 h-5 inline mr-2" />Failed to load audit history: {(error as Error).message}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Timestamp</th><th>Admin</th><th>Role</th><th>Action</th><th>Entity</th><th>Entity ID</th><th>Details</th><th>IP Address</th><th>Outcome</th></tr></thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id}>
                    <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(log.created_at)}</td>
                    <td className="font-medium text-sm whitespace-nowrap">{log.admin_name || 'System'}</td>
                    <td><span className={cn('status-badge', roleColors[log.admin_role ?? ''] ?? 'bg-gray-100 text-gray-600')}>{roleLabels[log.admin_role ?? ''] ?? log.admin_role ?? '—'}</span></td>
                    <td className="text-sm font-semibold whitespace-nowrap">{log.action}</td>
                    <td className="text-sm">{log.entity || '—'}</td>
                    <td className="font-mono text-xs text-primary">{log.entity_id || '—'}</td>
                    <td className="text-xs text-muted-foreground max-w-[250px] truncate" title={log.details || ''}>{log.details || '—'}</td>
                    <td className="font-mono text-xs text-muted-foreground">{log.ip_address || '—'}</td>
                    <td><span className={cn('status-badge', log.outcome === 'success' ? 'bg-green-100 text-green-700' : log.outcome === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700')}>{log.outcome || 'unknown'}</span></td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={9} className="py-10 text-center text-sm text-muted-foreground">No audit records match this filter.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
