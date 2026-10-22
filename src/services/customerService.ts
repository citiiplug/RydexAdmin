import { supabase } from '@/lib/supabase';
import { normalizeStatus, normalizeServiceType } from '@/lib/utils';
import type { Customer, CustomerStatus, ServiceRequest, Vehicle } from '@/types';
import { MOCK_CUSTOMERS, MOCK_REQUESTS } from '@/data/mockData';

export interface CustomerFilterParams {
  search?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

export interface CustomerStats {
  total: number;
  active: number;
  pending: number;
  suspended: number;
  flagged: number;
}

export interface CustomerListResult {
  customers: Customer[];
  stats: CustomerStats;
  total: number;
  limit: number;
  offset: number;
  isLive: boolean;
}

export interface CustomerDetailResult {
  customer: Customer & {
    vehicles: Vehicle[];
    serviceHistory: ServiceRequest[];
  };
  isLive: boolean;
}

/**
 * Fetch paginated list of customers with optional search and status filtering.
 * Tries backend Edge Function first; falls back to direct Supabase DB queries or local mock data.
 */
export async function getCustomers(params?: CustomerFilterParams): Promise<CustomerListResult> {
  const search = params?.search?.trim() || '';
  const status = params?.status || 'all';
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;

  const queryParams = new URLSearchParams();
  if (search) queryParams.set('search', search);
  if (status && status !== 'all') queryParams.set('status', status);
  if (limit) queryParams.set('limit', limit.toString());
  if (offset) queryParams.set('offset', offset.toString());

  const fnPath = queryParams.toString() ? `customers?${queryParams.toString()}` : 'customers';

  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(fnPath, {
      method: 'GET',
    });

    if (!edgeErr && edgeData && Array.isArray(edgeData.data)) {
      return {
        customers: edgeData.data,
        stats: edgeData.stats ?? {
          total: edgeData.total ?? edgeData.data.length,
          active: edgeData.data.filter((c: Customer) => c.status === 'active').length,
          pending: edgeData.data.filter((c: Customer) => c.status === 'pending').length,
          suspended: edgeData.data.filter((c: Customer) => c.status === 'suspended').length,
          flagged: edgeData.data.filter((c: Customer) => c.status === 'flagged').length,
        },
        total: edgeData.total ?? edgeData.data.length,
        limit,
        offset,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Edge Function getCustomers failed, attempting direct Supabase query:', err);
  }

  // Fallback 1: Direct Supabase client query
  try {
    let q = supabase.from('customer_profiles').select('*', { count: 'exact' });
    if (search) {
      q = q.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
    }
    if (status && status !== 'all') {
      q = q.eq('status', status);
    }
    q = q.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
    const { data: dbCustomers, count, error: dbErr } = await q;

    if (!dbErr && dbCustomers && dbCustomers.length > 0) {
      const formatted: Customer[] = dbCustomers.map((c) => ({
        id: c.id,
        name: c.name || 'Unnamed Customer',
        email: c.email || '',
        phone: c.phone || 'N/A',
        status: (c.status || 'active') as CustomerStatus,
        verificationStatus: c.status === 'suspended' ? 'suspended' : 'verified',
        registeredAt: c.created_at,
        lastActive: c.last_active_at || c.updated_at || c.created_at,
        totalJobs: 0,
        totalSpent: 0,
        vehicles: [],
        rating: 0,
        disputes: 0,
      }));

      return {
        customers: formatted,
        stats: {
          total: count ?? formatted.length,
          active: formatted.filter((c) => c.status === 'active').length,
          pending: formatted.filter((c) => c.status === 'pending').length,
          suspended: formatted.filter((c) => c.status === 'suspended').length,
          flagged: formatted.filter((c) => c.status === 'flagged').length,
        },
        total: count ?? formatted.length,
        limit,
        offset,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Direct database query getCustomers failed, falling back to mock data:', err);
  }

  // Fallback 2: Local mock data
  const filtered = MOCK_CUSTOMERS.filter((c) => {
    const matchesSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    const matchesStatus = status === 'all' || c.status === status;
    return matchesSearch && matchesStatus;
  });

  return {
    customers: filtered.slice(offset, offset + limit),
    stats: {
      total: MOCK_CUSTOMERS.length,
      active: MOCK_CUSTOMERS.filter((c) => c.status === 'active').length,
      pending: MOCK_CUSTOMERS.filter((c) => c.status === 'pending').length,
      suspended: MOCK_CUSTOMERS.filter((c) => c.status === 'suspended').length,
      flagged: MOCK_CUSTOMERS.filter((c) => c.status === 'flagged').length,
    },
    total: filtered.length,
    limit,
    offset,
    isLive: false,
  };
}

/**
 * Fetch a single customer by ID with their registered vehicles and service history.
 */
export async function getCustomerById(id: string): Promise<CustomerDetailResult> {
  // 1. Try backend Edge Function
  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(`customers?id=${id}`, {
      method: 'GET',
    });

    if (!edgeErr && edgeData?.data) {
      return {
        customer: edgeData.data,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn(`Edge Function getCustomerById(${id}) failed, trying fallback:`, err);
  }

  // 2. Try direct Supabase query
  try {
    const { data: profile, error: pErr } = await supabase
      .from('customer_profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!pErr && profile) {
      const [{ data: vehicles }, { data: requests }] = await Promise.all([
        supabase.from('vehicles').select('*').eq('user_id', id).order('created_at', { ascending: false }),
        supabase.from('service_requests').select('*').eq('customer_id', id).order('created_at', { ascending: false }),
      ]);

      const formattedVehicles: Vehicle[] = (vehicles || []).map((v) => ({
        id: v.id,
        make: v.make || 'Unknown',
        model: v.model || '',
        year: Number(v.year) || new Date().getFullYear(),
        registration: v.plate_number || 'N/A',
        color: v.color || 'Unspecified',
        customerId: id,
      }));

      const formattedRequests: ServiceRequest[] = (requests || []).map((r) => ({
        id: r.id,
        customerId: r.customer_id,
        customerName: profile.name || 'Customer',
        providerId: r.provider_id,
        providerName: r.provider_name || undefined,
        vehicleId: r.vehicle_id || '',
        vehicleInfo: '',
        status: normalizeStatus(r.status),
        serviceType: normalizeServiceType(r.service_type),
        problem: r.description || (r.problem_categories?.join(', ') || 'Service request'),
        location: r.location || 'Lagos',
        createdAt: r.created_at,
        updatedAt: r.updated_at || r.created_at,
        amount: r.total_fee != null ? Number(r.total_fee) : undefined,
        rating: r.overall_rating != null ? Number(r.overall_rating) : undefined,
      }));

      const totalSpent = formattedRequests.reduce((sum, r) => sum + (r.amount || 0), 0);
      const rated = formattedRequests.filter((r) => r.rating != null);
      const rating = rated.length > 0 ? rated.reduce((s, r) => s + (r.rating || 0), 0) / rated.length : 0;

      return {
        customer: {
          id: profile.id,
          name: profile.name || 'Customer',
          email: profile.email || '',
          phone: profile.phone || 'N/A',
          status: (profile.status || 'active') as CustomerStatus,
          verificationStatus: profile.status === 'suspended' ? 'suspended' : 'verified',
          registeredAt: profile.created_at,
          lastActive: profile.last_active_at || profile.updated_at || profile.created_at,
          totalJobs: formattedRequests.length,
          totalSpent,
          vehicles: formattedVehicles,
          serviceHistory: formattedRequests,
          rating: Math.round(rating * 10) / 10,
          disputes: formattedRequests.filter((r) => r.status === 'disputed').length,
          avatarUrl: profile.avatar_url,
          username: profile.username,
          statusReason: profile.status_reason,
          statusChangedAt: profile.status_changed_at,
        },
        isLive: true,
      };
    }
  } catch (err) {
    console.warn(`Direct DB query getCustomerById(${id}) failed, falling back to mock data:`, err);
  }

  // 3. Fallback to mock data
  const mockCustomer = MOCK_CUSTOMERS.find((c) => c.id === id) || MOCK_CUSTOMERS[0];
  const mockRequests = MOCK_REQUESTS.filter((r) => r.customerId === mockCustomer.id);

  return {
    customer: {
      ...mockCustomer,
      serviceHistory: mockRequests,
    },
    isLive: false,
  };
}

/**
 * Update a customer's account status (suspend, reactivate, or flag)
 * Calls the backend account-status Edge Function with audit logging & auth ban sync.
 */
export async function updateCustomerStatus(
  id: string,
  action: 'suspend' | 'reactivate' | 'flag',
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('account-status', {
      method: 'POST',
      body: {
        target: 'customer',
        action,
        id,
        reason: action !== 'reactivate' ? reason || `${action} action initiated by admin` : undefined,
      },
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to update customer status' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error while updating customer status' };
  }
}
