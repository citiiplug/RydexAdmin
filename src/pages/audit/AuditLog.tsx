import { useState } from 'react';
import { Search, Filter, Download, ScrollText } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_AUDIT_LOGS, formatDateTime } from '@/data/mockData';
import { cn } from '@/lib/utils';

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

export default function AuditLog() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = MOCK_AUDIT_LOGS.filter((log) => {
    const matchSearch = !search ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.adminName.toLowerCase().includes(search.toLowerCase()) ||
      log.entityId.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || log.adminRole === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Log</h1>
          <p className="page-subtitle">Complete record of all administrative actions — read-only</p>
        </div>
        <button className="btn-secondary"><Download className="w-4 h-4" /> Export Log</button>
      </div>

      <div className="section-card mb-4 p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
        <ScrollText className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">Audit logs are immutable records of administrative activity. They cannot be edited or deleted by any administrator, including Super Admins.</p>
      </div>

      <div className="section-card mb-6">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search actions, admin, entity ID..." className="input-field pl-9" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field w-auto min-w-[180px]">
            <option value="all">All Roles</option>
            {Object.entries(roleLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <button className="btn-secondary"><Filter className="w-4 h-4" /> Date Range</button>
        </div>
      </div>

      <div className="section-card">
        <div className="section-card-header">
          <div className="section-card-title">Audit Records ({filtered.length})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Admin</th>
                <th>Role</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Entity ID</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>
              {(filtered.length > 0 ? filtered : MOCK_AUDIT_LOGS).map((log) => (
                <tr key={log.id}>
                  <td className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(log.timestamp)}</td>
                  <td className="font-medium text-sm whitespace-nowrap">{log.adminName}</td>
                  <td>
                    <span className={cn('status-badge', roleColors[log.adminRole] ?? 'bg-gray-100 text-gray-600')}>
                      {roleLabels[log.adminRole] ?? log.adminRole}
                    </span>
                  </td>
                  <td className="text-sm font-semibold whitespace-nowrap">{log.action}</td>
                  <td className="text-sm">{log.entity}</td>
                  <td className="font-mono text-xs text-primary">{log.entityId}</td>
                  <td className="text-xs text-muted-foreground max-w-[250px] truncate">{log.details}</td>
                  <td className="font-mono text-xs text-muted-foreground">{log.ipAddress}</td>
                  <td>
                    <span className={cn('status-badge',
                      log.outcome === 'success' ? 'bg-green-100 text-green-700' :
                      log.outcome === 'failed' ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    )}>
                      {log.outcome}
                    </span>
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
