import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Calendar, Shield, Car, FileText, Star, AlertTriangle, MessageSquare, Ban, CheckCircle } from 'lucide-react';
import AdminLayout from '@/components/layout/AdminLayout';
import { MOCK_CUSTOMERS, MOCK_REQUESTS, formatDate, formatDateTime, formatCurrency } from '@/data/mockData';
import { cn } from '@/lib/utils';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const customer = MOCK_CUSTOMERS.find((c) => c.id === id) ?? MOCK_CUSTOMERS[0];
  const customerRequests = MOCK_REQUESTS.filter((r) => r.customerId === customer.id);

  const statusColor = {
    active: 'status-active',
    pending: 'status-pending',
    suspended: 'status-suspended',
    flagged: 'bg-orange-100 text-orange-700',
    rejected: 'status-suspended',
  }[customer.status] ?? 'bg-gray-100 text-gray-700';

  return (
    <AdminLayout>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/customers')} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="page-title">{customer.name}</h1>
          <p className="page-subtitle">Customer ID: {customer.id}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {customer.status === 'active' ? (
            <button className="btn-danger"><Ban className="w-4 h-4" /> Suspend Account</button>
          ) : (
            <button className="btn-primary"><CheckCircle className="w-4 h-4" /> Reactivate</button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <div className="section-card p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold" style={{ background: 'hsl(var(--primary))' }}>
              {customer.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold">{customer.name}</h2>
              <span className={cn('status-badge mt-1', statusColor)}>{customer.status}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span>{customer.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span>{customer.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span>Joined {formatDate(customer.registeredAt)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Shield className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className={cn('status-badge',
                customer.verificationStatus === 'verified' ? 'status-verified' : 'status-pending'
              )}>
                {customer.verificationStatus.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{customer.totalJobs}</div>
              <div className="text-xs text-muted-foreground">Total Jobs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{formatCurrency(customer.totalSpent)}</div>
              <div className="text-xs text-muted-foreground">Total Spent</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                {customer.rating > 0 ? customer.rating.toFixed(1) : 'N/A'}
              </div>
              <div className="text-xs text-muted-foreground">Rating</div>
            </div>
            <div className="text-center">
              <div className={cn('text-2xl font-bold', customer.disputes > 0 && 'text-destructive')}>{customer.disputes}</div>
              <div className="text-xs text-muted-foreground">Disputes</div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <button className="w-full btn-secondary justify-center"><MessageSquare className="w-4 h-4" /> Contact Customer</button>
          </div>
        </div>

        {/* Right panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Vehicles */}
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-card-title flex items-center gap-2"><Car className="w-4 h-4" /> Registered Vehicles</div>
              <button className="btn-secondary text-xs">Add Vehicle</button>
            </div>
            <div className="p-4">
              {[
                { make: 'Toyota', model: 'Camry', year: 2019, reg: 'LSD-482-HJ', color: 'Silver' },
                { make: 'Honda', model: 'Pilot', year: 2021, reg: 'LSD-901-KA', color: 'Black' },
              ].map((v, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Car className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{v.year} {v.make} {v.model}</div>
                      <div className="text-xs text-muted-foreground">Reg: {v.reg} • {v.color}</div>
                    </div>
                  </div>
                  <button className="btn-secondary text-xs">View History</button>
                </div>
              ))}
              {customer.vehicles.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-4">No vehicles registered by this customer.</p>
              )}
            </div>
          </div>

          {/* Service History */}
          <div className="section-card">
            <div className="section-card-header">
              <div className="section-card-title flex items-center gap-2"><FileText className="w-4 h-4" /> Service History</div>
            </div>
            <div className="overflow-x-auto">
              {customerRequests.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Date</th>
                      <th>Problem</th>
                      <th>Provider</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerRequests.map((req) => (
                      <tr key={req.id}>
                        <td className="font-mono text-xs font-semibold text-primary">{req.id}</td>
                        <td className="text-xs text-muted-foreground">{formatDate(req.createdAt)}</td>
                        <td className="text-xs max-w-[180px] truncate">{req.problem}</td>
                        <td className="text-sm">{req.providerName ?? <span className="text-muted-foreground italic">N/A</span>}</td>
                        <td className="text-sm font-medium">{req.amount ? `₦${req.amount.toLocaleString()}` : '-'}</td>
                        <td>
                          <span className={cn('status-badge',
                            req.status === 'completed' ? 'status-completed' :
                            req.status === 'cancelled' ? 'status-cancelled' :
                            req.status === 'disputed' ? 'status-disputed' :
                            'status-pending'
                          )}>
                            {req.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-6 text-center text-sm text-muted-foreground">No service history found.</div>
              )}
            </div>
          </div>

          {/* Internal Notes */}
          <div className="section-card p-6">
            <div className="section-card-title mb-4">Internal Notes</div>
            <textarea
              className="input-field resize-none h-24 text-sm"
              placeholder="Add an internal note about this customer (not visible to customer)..."
            />
            <div className="flex justify-end mt-2">
              <button className="btn-primary text-xs">Save Note</button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
