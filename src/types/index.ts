export type AdminRole =
  | 'super_admin'
  | 'operations_admin'
  | 'verification_admin'
  | 'finance_admin'
  | 'support_admin'
  | 'content_admin'
  | 'analytics_admin';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export type CustomerStatus = 'active' | 'pending' | 'suspended' | 'flagged' | 'rejected';
export type VerificationStatus = 'pending' | 'under_review' | 'verified' | 'rejected' | 'suspended' | 'expired' | 'requires_update';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  verificationStatus: VerificationStatus;
  registeredAt: string;
  lastActive: string;
  totalJobs: number;
  totalSpent: number;
  vehicles: Vehicle[];
  rating: number;
  disputes: number;
  avatarUrl?: string | null;
  username?: string;
  statusReason?: string | null;
  statusChangedAt?: string | null;
  serviceHistory?: ServiceRequest[];
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  registration: string;
  vin?: string;
  color: string;
  customerId: string;
}

export type ProviderStatus = 'active' | 'pending' | 'suspended' | 'rejected' | 'offline' | 'busy' | 'available';

export interface Provider {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName?: string;
  localGovernmentArea?: string | null;
  termsVersion?: string | null;
  termsAcceptedAt?: string | null;
  status: ProviderStatus;
  verificationStatus: VerificationStatus;
  specialties: string[];
  rating: number;
  totalJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  acceptanceRate: number;
  avgResponseTime: string;
  avgArrivalTime: string;
  totalEarnings: number;
  location: string;
  joinedAt: string;
  isOnline: boolean;
  isActive?: boolean;
  isFlagged?: boolean;
  disputes: number;
  complaints: number;
}

export type RequestStatus =
  | 'new'
  | 'matching'
  | 'provider_found'
  | 'accepted'
  | 'en_route'
  | 'arrived'
  | 'diagnosing'
  | 'awaiting_approval'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export type ServiceType = 'quick_repair' | 'towing' | 'not_sure' | 'emergency';

export interface ServiceRequest {
  id: string;
  customerId: string;
  customerName: string;
  providerId?: string;
  providerName?: string;
  vehicleId: string;
  vehicleInfo: string;
  status: RequestStatus;
  serviceType: ServiceType;
  problem: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  amount?: number;
  paymentStatus?: 'pending' | 'held' | 'released' | 'refunded';
  rating?: number;
}

export type PaymentStatus = 'pending' | 'held' | 'completed' | 'failed' | 'refunded' | 'partial_refund' | 'disputed';

export interface Payment {
  id: string;
  transactionId: string;
  jobId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  grossAmount: number;
  platformFee: number;
  providerAmount: number;
  status: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
  settledAt?: string;
}

export type DisputeStatus = 'open' | 'under_review' | 'awaiting_info' | 'resolved' | 'escalated' | 'closed';
export type DisputeCategory =
  | 'poor_workmanship'
  | 'incomplete_service'
  | 'incorrect_diagnosis'
  | 'unexpected_charge'
  | 'unapproved_work'
  | 'vehicle_damage'
  | 'provider_misconduct'
  | 'customer_misconduct'
  | 'payment_issue'
  | 'other';

export interface Dispute {
  id: string;
  jobId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  category: DisputeCategory;
  status: DisputeStatus;
  amount: number;
  description: string;
  resolution?: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminName: string;
  adminRole: AdminRole;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  ipAddress: string;
  timestamp: string;
  outcome: 'success' | 'failed' | 'pending';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface DashboardKPI {
  totalCustomers: number;
  pendingCustomers: number;
  totalProviders: number;
  pendingProviders: number;
  onlineProviders: number;
  activeRequests: number;
  activeJobs: number;
  completedToday: number;
  cancelledToday: number;
  revenueToday: number;
  revenueMonth: number;
  pendingDisputes: number;
  pendingRefunds: number;
  providerPayouts: number;
}
