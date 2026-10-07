import type {
  Customer, Provider, ServiceRequest, Payment, Dispute,
  AuditLog, AdminUser, DashboardKPI, Vehicle
} from '@/types';

export const MOCK_ADMIN: AdminUser = {
  id: 'admin-001',
  name: 'Emeka Okafor',
  email: 'emeka@rydex.ng',
  role: 'super_admin',
  isActive: true,
  lastLogin: '2026-10-06T08:30:00Z',
  createdAt: '2025-01-01T00:00:00Z',
};

export const MOCK_ADMINS: AdminUser[] = [
  { id: 'admin-001', name: 'Emeka Okafor', email: 'emeka@rydex.ng', role: 'super_admin', isActive: true, lastLogin: '2026-10-06T08:30:00Z', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'admin-002', name: 'Ngozi Adeyemi', email: 'ngozi@rydex.ng', role: 'operations_admin', isActive: true, lastLogin: '2026-10-06T07:15:00Z', createdAt: '2025-03-15T00:00:00Z' },
  { id: 'admin-003', name: 'Chukwudi Eze', email: 'chukwudi@rydex.ng', role: 'finance_admin', isActive: true, lastLogin: '2026-10-05T16:45:00Z', createdAt: '2025-03-20T00:00:00Z' },
  { id: 'admin-004', name: 'Amara Nwosu', email: 'amara@rydex.ng', role: 'verification_admin', isActive: true, lastLogin: '2026-10-06T09:00:00Z', createdAt: '2025-04-01T00:00:00Z' },
  { id: 'admin-005', name: 'Tunde Fashola', email: 'tunde@rydex.ng', role: 'support_admin', isActive: true, lastLogin: '2026-10-06T08:00:00Z', createdAt: '2025-05-10T00:00:00Z' },
  { id: 'admin-006', name: 'Funmi Abiodun', email: 'funmi@rydex.ng', role: 'analytics_admin', isActive: false, lastLogin: '2026-10-01T10:30:00Z', createdAt: '2025-06-01T00:00:00Z' },
];

export const MOCK_KPI: DashboardKPI = {
  totalCustomers: 12847,
  pendingCustomers: 143,
  totalProviders: 3421,
  pendingProviders: 67,
  onlineProviders: 892,
  activeRequests: 234,
  activeJobs: 189,
  completedToday: 412,
  cancelledToday: 38,
  revenueToday: 2840000,
  revenueMonth: 47200000,
  pendingDisputes: 29,
  pendingRefunds: 18,
  providerPayouts: 38600000,
};

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'cust-001', name: 'Adaeze Okonkwo', email: 'adaeze@gmail.com', phone: '+234 803 456 7890', status: 'active', verificationStatus: 'verified', registeredAt: '2025-06-15', lastActive: '2026-10-06', totalJobs: 14, totalSpent: 425000, vehicles: [], rating: 4.8, disputes: 0 },
  { id: 'cust-002', name: 'Babatunde Olanrewaju', email: 'baba.tunde@yahoo.com', phone: '+234 807 234 5678', status: 'active', verificationStatus: 'verified', registeredAt: '2025-07-22', lastActive: '2026-10-05', totalJobs: 7, totalSpent: 198000, vehicles: [], rating: 4.5, disputes: 1 },
  { id: 'cust-003', name: 'Chidinma Obiora', email: 'chidinma.o@hotmail.com', phone: '+234 812 345 6789', status: 'pending', verificationStatus: 'pending', registeredAt: '2026-09-28', lastActive: '2026-10-01', totalJobs: 0, totalSpent: 0, vehicles: [], rating: 0, disputes: 0 },
  { id: 'cust-004', name: 'Dele Adeleke', email: 'dele.adeleke@gmail.com', phone: '+234 805 678 9012', status: 'suspended', verificationStatus: 'suspended', registeredAt: '2025-04-10', lastActive: '2026-09-15', totalJobs: 23, totalSpent: 672000, vehicles: [], rating: 3.2, disputes: 4 },
  { id: 'cust-005', name: 'Eno Ekpeyong', email: 'eno.e@gmail.com', phone: '+234 813 456 7890', status: 'active', verificationStatus: 'verified', registeredAt: '2025-08-03', lastActive: '2026-10-06', totalJobs: 5, totalSpent: 145000, vehicles: [], rating: 5.0, disputes: 0 },
  { id: 'cust-006', name: 'Fatima Usman', email: 'fatima.u@yahoo.com', phone: '+234 806 789 0123', status: 'active', verificationStatus: 'verified', registeredAt: '2025-05-20', lastActive: '2026-10-04', totalJobs: 11, totalSpent: 334000, vehicles: [], rating: 4.7, disputes: 0 },
  { id: 'cust-007', name: 'Gbenga Afolabi', email: 'gbenga.a@gmail.com', phone: '+234 814 567 8901', status: 'flagged', verificationStatus: 'under_review', registeredAt: '2025-09-12', lastActive: '2026-10-02', totalJobs: 3, totalSpent: 89000, vehicles: [], rating: 3.8, disputes: 2 },
  { id: 'cust-008', name: 'Hadiza Mohammed', email: 'hadiza.m@gmail.com', phone: '+234 803 890 1234', status: 'active', verificationStatus: 'verified', registeredAt: '2025-03-28', lastActive: '2026-10-06', totalJobs: 19, totalSpent: 567000, vehicles: [], rating: 4.9, disputes: 0 },
];

export const MOCK_PROVIDERS: Provider[] = [
  { id: 'prov-001', name: 'John Okafor', email: 'john.auto@gmail.com', phone: '+234 803 111 2222', businessName: 'John Auto Services', status: 'active', verificationStatus: 'verified', specialties: ['General Mechanic', 'Diagnostic Specialist'], rating: 4.9, totalJobs: 342, completedJobs: 318, cancelledJobs: 12, acceptanceRate: 94, avgResponseTime: '3 min', avgArrivalTime: '18 min', totalEarnings: 8420000, location: 'Lagos Island', joinedAt: '2025-02-10', isOnline: true, disputes: 2, complaints: 1 },
  { id: 'prov-002', name: 'Emeka Nwosu', email: 'emeka.tyres@gmail.com', phone: '+234 807 333 4444', businessName: 'Emeka Tyre Centre', status: 'active', verificationStatus: 'verified', specialties: ['Tyre Technician', 'Battery Specialist'], rating: 4.7, totalJobs: 218, completedJobs: 203, cancelledJobs: 8, acceptanceRate: 91, avgResponseTime: '4 min', avgArrivalTime: '22 min', totalEarnings: 5340000, location: 'Victoria Island', joinedAt: '2025-03-15', isOnline: true, disputes: 1, complaints: 3 },
  { id: 'prov-003', name: 'Uche Abia', email: 'uche.towing@gmail.com', phone: '+234 812 555 6666', businessName: 'Uche Towing Services', status: 'active', verificationStatus: 'verified', specialties: ['Towing Provider'], rating: 4.8, totalJobs: 156, completedJobs: 149, cancelledJobs: 4, acceptanceRate: 97, avgResponseTime: '2 min', avgArrivalTime: '28 min', totalEarnings: 7820000, location: 'Ikeja', joinedAt: '2025-01-20', isOnline: false, disputes: 0, complaints: 0 },
  { id: 'prov-004', name: 'Segun Adelowo', email: 'segun.auto@gmail.com', phone: '+234 805 777 8888', businessName: 'Segun Auto Electric', status: 'pending', verificationStatus: 'pending', specialties: ['Auto Electrician', 'AC Specialist'], rating: 0, totalJobs: 0, completedJobs: 0, cancelledJobs: 0, acceptanceRate: 0, avgResponseTime: '-', avgArrivalTime: '-', totalEarnings: 0, location: 'Surulere', joinedAt: '2026-09-28', isOnline: false, disputes: 0, complaints: 0 },
  { id: 'prov-005', name: 'Kemi Adeyemi', email: 'kemi.mobile@gmail.com', phone: '+234 813 999 0000', businessName: 'Kemi Mobile Mechanic', status: 'suspended', verificationStatus: 'suspended', specialties: ['General Mechanic', 'Brake Specialist'], rating: 3.1, totalJobs: 89, completedJobs: 72, cancelledJobs: 23, acceptanceRate: 68, avgResponseTime: '8 min', avgArrivalTime: '35 min', totalEarnings: 1890000, location: 'Yaba', joinedAt: '2025-06-05', isOnline: false, disputes: 8, complaints: 12 },
  { id: 'prov-006', name: 'Chike Obioma', email: 'chike.diag@gmail.com', phone: '+234 806 222 3333', businessName: 'Chike Diagnostics', status: 'active', verificationStatus: 'verified', specialties: ['Diagnostic Specialist', 'General Mechanic'], rating: 4.6, totalJobs: 134, completedJobs: 128, cancelledJobs: 5, acceptanceRate: 89, avgResponseTime: '5 min', avgArrivalTime: '20 min', totalEarnings: 4230000, location: 'Lekki', joinedAt: '2025-04-22', isOnline: true, disputes: 1, complaints: 2 },
];

export const MOCK_REQUESTS: ServiceRequest[] = [
  { id: 'RXD-10501', customerId: 'cust-001', customerName: 'Adaeze Okonkwo', providerId: 'prov-001', providerName: 'John Okafor', vehicleId: 'veh-001', vehicleInfo: '2019 Toyota Camry (LSD-482-HJ)', status: 'in_progress', serviceType: 'quick_repair', problem: 'Engine overheating, temperature gauge in red', location: 'Ozumba Mbadiwe Ave, VI, Lagos', createdAt: '2026-10-06T09:15:00Z', updatedAt: '2026-10-06T09:42:00Z', amount: 45000, paymentStatus: 'held', rating: undefined },
  { id: 'RXD-10502', customerId: 'cust-002', customerName: 'Babatunde Olanrewaju', providerId: 'prov-002', providerName: 'Emeka Nwosu', vehicleId: 'veh-002', vehicleInfo: '2021 Honda CR-V (KJA-124-LA)', status: 'en_route', serviceType: 'quick_repair', problem: 'Flat tyre on expressway', location: 'Lagos-Ibadan Expressway KM 14', createdAt: '2026-10-06T09:30:00Z', updatedAt: '2026-10-06T09:38:00Z', amount: 15000, paymentStatus: 'held', rating: undefined },
  { id: 'RXD-10503', customerId: 'cust-005', customerName: 'Eno Ekpeyong', providerId: undefined, providerName: undefined, vehicleId: 'veh-003', vehicleInfo: '2020 Hyundai Tucson (ABJ-334-KA)', status: 'matching', serviceType: 'not_sure', problem: "Car makes strange noise when starting. Not sure what it is.", location: 'Wuse II, Abuja', createdAt: '2026-10-06T09:45:00Z', updatedAt: '2026-10-06T09:45:00Z', amount: undefined, paymentStatus: 'pending', rating: undefined },
  { id: 'RXD-10504', customerId: 'cust-006', customerName: 'Fatima Usman', providerId: 'prov-003', providerName: 'Uche Abia', vehicleId: 'veh-004', vehicleInfo: '2018 Mercedes C300 (LSD-091-GB)', status: 'completed', serviceType: 'towing', problem: 'Complete engine failure, vehicle immobile', location: 'Admiralty Way, Lekki Phase 1', createdAt: '2026-10-06T07:00:00Z', updatedAt: '2026-10-06T09:20:00Z', amount: 85000, paymentStatus: 'released', rating: 5 },
  { id: 'RXD-10499', customerId: 'cust-008', customerName: 'Hadiza Mohammed', providerId: 'prov-006', providerName: 'Chike Obioma', vehicleId: 'veh-005', vehicleInfo: '2022 Kia Sorento (AGL-782-MA)', status: 'completed', serviceType: 'quick_repair', problem: 'Check engine light on, car jerking', location: 'Allen Avenue, Ikeja', createdAt: '2026-10-05T14:30:00Z', updatedAt: '2026-10-05T17:45:00Z', amount: 62000, paymentStatus: 'released', rating: 4 },
  { id: 'RXD-10498', customerId: 'cust-002', customerName: 'Babatunde Olanrewaju', providerId: 'prov-005', providerName: 'Kemi Adeyemi', vehicleId: 'veh-002', vehicleInfo: '2021 Honda CR-V (KJA-124-LA)', status: 'disputed', serviceType: 'quick_repair', problem: 'Brake pads replacement', location: 'Maryland, Lagos', createdAt: '2026-10-04T11:00:00Z', updatedAt: '2026-10-05T08:30:00Z', amount: 35000, paymentStatus: 'disputed', rating: 1 },
  { id: 'RXD-10500', customerId: 'cust-007', customerName: 'Gbenga Afolabi', providerId: undefined, providerName: undefined, vehicleId: 'veh-006', vehicleInfo: '2017 Ford Focus (LSD-289-EF)', status: 'cancelled', serviceType: 'quick_repair', problem: 'Battery dead, car won\'t start', location: 'Ikorodu Road, Lagos', createdAt: '2026-10-06T08:00:00Z', updatedAt: '2026-10-06T08:15:00Z', amount: undefined, paymentStatus: 'pending', rating: undefined },
];

export const MOCK_PAYMENTS: Payment[] = [
  { id: 'pay-001', transactionId: 'TXN-20261006-0041', jobId: 'RXD-10504', customerId: 'cust-006', customerName: 'Fatima Usman', providerId: 'prov-003', providerName: 'Uche Abia', grossAmount: 85000, platformFee: 8500, providerAmount: 76500, status: 'completed', paymentMethod: 'Card', createdAt: '2026-10-06T07:00:00Z', settledAt: '2026-10-06T09:25:00Z' },
  { id: 'pay-002', transactionId: 'TXN-20261006-0038', jobId: 'RXD-10499', customerId: 'cust-008', customerName: 'Hadiza Mohammed', providerId: 'prov-006', providerName: 'Chike Obioma', grossAmount: 62000, platformFee: 6200, providerAmount: 55800, status: 'completed', paymentMethod: 'Transfer', createdAt: '2026-10-05T14:30:00Z', settledAt: '2026-10-05T18:00:00Z' },
  { id: 'pay-003', transactionId: 'TXN-20261006-0045', jobId: 'RXD-10501', customerId: 'cust-001', customerName: 'Adaeze Okonkwo', providerId: 'prov-001', providerName: 'John Okafor', grossAmount: 45000, platformFee: 4500, providerAmount: 40500, status: 'held', paymentMethod: 'Card', createdAt: '2026-10-06T09:20:00Z', settledAt: undefined },
  { id: 'pay-004', transactionId: 'TXN-20261006-0046', jobId: 'RXD-10502', customerId: 'cust-002', customerName: 'Babatunde Olanrewaju', providerId: 'prov-002', providerName: 'Emeka Nwosu', grossAmount: 15000, platformFee: 1500, providerAmount: 13500, status: 'held', paymentMethod: 'Wallet', createdAt: '2026-10-06T09:35:00Z', settledAt: undefined },
  { id: 'pay-005', transactionId: 'TXN-20261004-0021', jobId: 'RXD-10498', customerId: 'cust-002', customerName: 'Babatunde Olanrewaju', providerId: 'prov-005', providerName: 'Kemi Adeyemi', grossAmount: 35000, platformFee: 3500, providerAmount: 31500, status: 'disputed', paymentMethod: 'Card', createdAt: '2026-10-04T11:00:00Z', settledAt: undefined },
];

export const MOCK_DISPUTES: Dispute[] = [
  { id: 'disp-001', jobId: 'RXD-10498', customerId: 'cust-002', customerName: 'Babatunde Olanrewaju', providerId: 'prov-005', providerName: 'Kemi Adeyemi', category: 'poor_workmanship', status: 'under_review', amount: 35000, description: 'Brake pads were not replaced properly. Car still making grinding noise after service. Provider claims job is done.', createdAt: '2026-10-05T08:30:00Z', updatedAt: '2026-10-06T07:00:00Z', assignedTo: 'Tunde Fashola', priority: 'high' },
  { id: 'disp-002', jobId: 'RXD-10445', customerId: 'cust-004', customerName: 'Dele Adeleke', providerId: 'prov-001', providerName: 'John Okafor', category: 'unexpected_charge', status: 'open', amount: 28000, description: 'Customer claims to have been charged for parts that were not replaced. Provider disputes this claim.', createdAt: '2026-10-04T14:00:00Z', updatedAt: '2026-10-04T14:00:00Z', assignedTo: undefined, priority: 'medium' },
  { id: 'disp-003', jobId: 'RXD-10412', customerId: 'cust-007', customerName: 'Gbenga Afolabi', providerId: 'prov-002', providerName: 'Emeka Nwosu', category: 'vehicle_damage', status: 'open', amount: 95000, description: 'Customer claims provider scratched vehicle during service. Provider denies. Photos submitted as evidence.', createdAt: '2026-10-03T10:15:00Z', updatedAt: '2026-10-03T10:15:00Z', assignedTo: undefined, priority: 'critical' },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-001', adminId: 'admin-003', adminName: 'Chukwudi Eze', adminRole: 'finance_admin', action: 'Approved Refund', entity: 'Payment', entityId: 'TXN-20261001-0015', details: 'Approved partial refund of ₦18,000 following dispute resolution in favour of customer', ipAddress: '105.112.45.67', timestamp: '2026-10-06T08:45:00Z', outcome: 'success' },
  { id: 'log-002', adminId: 'admin-004', adminName: 'Amara Nwosu', adminRole: 'verification_admin', action: 'Provider Approved', entity: 'Provider', entityId: 'prov-007', details: 'Approved provider Tayo Motors after document verification. All credentials valid.', ipAddress: '105.112.45.89', timestamp: '2026-10-06T08:30:00Z', outcome: 'success' },
  { id: 'log-003', adminId: 'admin-002', adminName: 'Ngozi Adeyemi', adminRole: 'operations_admin', action: 'Provider Suspended', entity: 'Provider', entityId: 'prov-005', details: 'Suspended Kemi Adeyemi due to 8 disputes and poor performance metrics. Auto-ban triggered.', ipAddress: '105.112.46.12', timestamp: '2026-10-05T16:20:00Z', outcome: 'success' },
  { id: 'log-004', adminId: 'admin-001', adminName: 'Emeka Okafor', adminRole: 'super_admin', action: 'Commission Updated', entity: 'Settings', entityId: 'commission-general', details: 'Updated general platform commission from 9% to 10% effective 1 Nov 2026. Historical transactions unaffected.', ipAddress: '105.112.44.200', timestamp: '2026-10-05T14:00:00Z', outcome: 'success' },
  { id: 'log-005', adminId: 'admin-005', adminName: 'Tunde Fashola', adminRole: 'support_admin', action: 'Account Flagged', entity: 'Customer', entityId: 'cust-007', details: 'Flagged Gbenga Afolabi account for multiple payment failures and dispute activity.', ipAddress: '105.112.45.78', timestamp: '2026-10-05T11:30:00Z', outcome: 'success' },
  { id: 'log-006', adminId: 'admin-002', adminName: 'Ngozi Adeyemi', adminRole: 'operations_admin', action: 'Job Reassigned', entity: 'Request', entityId: 'RXD-10491', details: 'Reassigned job from prov-008 to prov-001 after provider failed to respond within SLA.', ipAddress: '105.112.46.12', timestamp: '2026-10-05T09:45:00Z', outcome: 'success' },
];

export const revenueChartData = [
  { month: 'Apr', revenue: 28400000, jobs: 3240 },
  { month: 'May', revenue: 31200000, jobs: 3680 },
  { month: 'Jun', revenue: 35600000, jobs: 4120 },
  { month: 'Jul', revenue: 38900000, jobs: 4560 },
  { month: 'Aug', revenue: 42100000, jobs: 4890 },
  { month: 'Sep', revenue: 44800000, jobs: 5210 },
  { month: 'Oct', revenue: 47200000, jobs: 5480 },
];

export const serviceTypeData = [
  { name: 'Quick Repair', value: 58, color: '#F59E0B' },
  { name: 'Towing', value: 22, color: '#3B82F6' },
  { name: 'Not Sure', value: 15, color: '#8B5CF6' },
  { name: 'Emergency', value: 5, color: '#EF4444' },
];

export const requestStatusData = [
  { status: 'Completed', count: 5218, color: '#22C55E' },
  { status: 'Cancelled', count: 312, color: '#EF4444' },
  { status: 'Disputed', count: 89, color: '#F59E0B' },
  { status: 'Active', count: 234, color: '#3B82F6' },
];

export const satisfactionData = [
  { week: 'W1', satisfied: 94, disputed: 3 },
  { week: 'W2', satisfied: 92, disputed: 4 },
  { week: 'W3', satisfied: 96, disputed: 2 },
  { week: 'W4', satisfied: 91, disputed: 5 },
  { week: 'W5', satisfied: 95, disputed: 3 },
  { week: 'W6', satisfied: 97, disputed: 2 },
];

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
