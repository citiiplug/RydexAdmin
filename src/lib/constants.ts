import type {
  AdminRole,
  RequestStatus,
  ServiceType,
  PaymentStatus,
  DisputeStatus,
} from '@/types';

/**
 * Standard labels and color classes for Admin Roles across Header, AdminUsers, and AuditLog
 */
export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  operations_admin: 'Operations Admin',
  verification_admin: 'Verification Admin',
  finance_admin: 'Finance Admin',
  support_admin: 'Support Admin',
  content_admin: 'Content Admin',
  analytics_admin: 'Analytics Admin',
};

export const ADMIN_ROLE_COLORS: Record<AdminRole, string> = {
  super_admin: 'bg-red-100 text-red-700',
  operations_admin: 'bg-blue-100 text-blue-700',
  verification_admin: 'bg-green-100 text-green-700',
  finance_admin: 'bg-amber-100 text-amber-700',
  support_admin: 'bg-purple-100 text-purple-700',
  content_admin: 'bg-teal-100 text-teal-700',
  analytics_admin: 'bg-indigo-100 text-indigo-700',
};

/**
 * Standard configuration for Service Request / Job Statuses
 */
export const REQUEST_STATUS_CONFIG: Record<
  RequestStatus,
  { label: string; className: string; dotColor: string }
> = {
  new: { label: 'New', className: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' },
  matching: { label: 'Matching', className: 'bg-purple-100 text-purple-700', dotColor: 'bg-purple-500' },
  provider_found: { label: 'Provider Found', className: 'bg-teal-100 text-teal-700', dotColor: 'bg-teal-500' },
  accepted: { label: 'Accepted', className: 'bg-cyan-100 text-cyan-700', dotColor: 'bg-cyan-500' },
  en_route: { label: 'En Route', className: 'bg-amber-100 text-amber-700', dotColor: 'bg-amber-500' },
  arrived: { label: 'Arrived', className: 'bg-indigo-100 text-indigo-700', dotColor: 'bg-indigo-500' },
  diagnosing: { label: 'Diagnosing', className: 'bg-violet-100 text-violet-700', dotColor: 'bg-violet-500' },
  awaiting_approval: { label: 'Awaiting Approval', className: 'bg-yellow-100 text-yellow-700', dotColor: 'bg-yellow-500' },
  in_progress: { label: 'In Progress', className: 'bg-orange-100 text-orange-700', dotColor: 'bg-orange-500' },
  completed: { label: 'Completed', className: 'bg-green-100 text-green-700', dotColor: 'bg-green-500' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700', dotColor: 'bg-red-500' },
  disputed: { label: 'Disputed', className: 'bg-red-100 text-red-800', dotColor: 'bg-red-700' },
};

/**
 * Standard configuration for Service Types
 */
export const SERVICE_TYPE_CONFIG: Record<
  ServiceType,
  { label: string; className: string; hexColor: string }
> = {
  quick_repair: { label: 'Quick Repair', className: 'bg-amber-100 text-amber-700', hexColor: '#F59E0B' },
  towing: { label: 'Towing', className: 'bg-blue-100 text-blue-700', hexColor: '#3B82F6' },
  not_sure: { label: 'Not Sure', className: 'bg-purple-100 text-purple-700', hexColor: '#8B5CF6' },
  emergency: { label: 'Emergency', className: 'bg-red-100 text-red-700', hexColor: '#EF4444' },
};

/**
 * Standard configuration for Payment Statuses
 */
export const PAYMENT_STATUS_CONFIG: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  pending: { label: 'Pending', className: 'bg-gray-100 text-gray-600' },
  held: { label: 'Held', className: 'bg-amber-100 text-amber-700' },
  completed: { label: 'Completed', className: 'bg-green-100 text-green-700' },
  failed: { label: 'Failed', className: 'bg-red-100 text-red-700' },
  refunded: { label: 'Refunded', className: 'bg-purple-100 text-purple-700' },
  partial_refund: { label: 'Partial Refund', className: 'bg-indigo-100 text-indigo-700' },
  disputed: { label: 'Disputed', className: 'bg-red-100 text-red-800' },
};

/**
 * Standard configuration for Dispute Statuses
 */
export const DISPUTE_STATUS_CONFIG: Record<
  DisputeStatus,
  { label: string; className: string }
> = {
  open: { label: 'Open', className: 'bg-blue-100 text-blue-700' },
  under_review: { label: 'Under Review', className: 'bg-amber-100 text-amber-700' },
  awaiting_info: { label: 'Awaiting Info', className: 'bg-purple-100 text-purple-700' },
  resolved: { label: 'Resolved', className: 'bg-green-100 text-green-700' },
  escalated: { label: 'Escalated', className: 'bg-red-100 text-red-700' },
  closed: { label: 'Closed', className: 'bg-gray-100 text-gray-600' },
};
