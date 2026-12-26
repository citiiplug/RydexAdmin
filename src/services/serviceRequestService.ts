import { supabase } from '@/lib/supabase';
import { normalizeStatus, normalizeServiceType } from '@/lib/utils';
import type { RequestStatus, ServiceRequest, ServiceType } from '@/types';
import { MOCK_REQUESTS } from '@/data/mockData';

export interface ServiceRequestFilterParams {
  search?: string;
  status?: string;
  serviceType?: string;
  providerId?: string;
  customerId?: string;
  limit?: number;
  offset?: number;
}

export interface ServiceRequestStats {
  total: number;
  active: number;
  matching: number;
  enRoute: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  disputed: number;
}

export interface TimelineEvent {
  id: string;
  eventType: string;
  status: string;
  actorId?: string | null;
  createdAt: string;
  description: string;
}

export interface DetailedServiceRequest extends ServiceRequest {
  customerEmail?: string;
  customerPhone?: string;
  customerAvatar?: string | null;
  providerPhone?: string;
  providerRating?: number;
  providerSpecialties?: string[];
  vehicle?: {
    id: string;
    make: string;
    model: string;
    year?: number;
    plateNumber: string;
    color?: string;
  } | null;
  diagnosisFee?: number;
  labourFee?: number;
  partsFee?: number;
  rydexFee?: number;
  satisfaction?: string | null;
  reviewText?: string | null;
  completionNotes?: string | null;
  timeline?: TimelineEvent[];
  dispute?: {
    id: string;
    status: string;
    category?: string;
    description?: string;
    createdAt: string;
  } | null;
  payment?: {
    id: string;
    transactionId?: string;
    amount?: number;
    status: string;
    method?: string;
    createdAt: string;
  } | null;
  rawStatus?: string;
  rawServiceType?: string;
  landmark?: string | null;
  latitude?: number;
  longitude?: number;
}

export interface ServiceRequestListResult {
  requests: ServiceRequest[];
  stats: ServiceRequestStats;
  total: number;
  limit: number;
  offset: number;
  isLive: boolean;
}

export interface ServiceRequestDetailResult {
  request: DetailedServiceRequest;
  isLive: boolean;
}

/**
 * Fetch paginated service requests with search, status, and service_type filters.
 * Tries the backend service-requests Edge Function first; falls back to direct DB or mock data.
 */
export async function getServiceRequests(
  params?: ServiceRequestFilterParams
): Promise<ServiceRequestListResult> {
  const search = params?.search?.trim() || '';
  const status = params?.status || 'all';
  const serviceType = params?.serviceType || 'all';
  const providerId = params?.providerId || '';
  const customerId = params?.customerId || '';
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;

  const queryParams = new URLSearchParams();
  if (search) queryParams.set('search', search);
  if (status && status !== 'all') queryParams.set('status', status);
  if (serviceType && serviceType !== 'all') queryParams.set('service_type', serviceType);
  if (providerId) queryParams.set('provider_id', providerId);
  if (customerId) queryParams.set('customer_id', customerId);
  if (limit) queryParams.set('limit', limit.toString());
  if (offset) queryParams.set('offset', offset.toString());

  const fnPath = queryParams.toString() ? `service-requests?${queryParams.toString()}` : 'service-requests';

  // 1. Try backend Edge Function
  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(fnPath, {
      method: 'GET',
    });

    if (!edgeErr && edgeData && Array.isArray(edgeData.data)) {
      return {
        requests: edgeData.data,
        stats: edgeData.stats ?? {
          total: edgeData.total ?? edgeData.data.length,
          active: edgeData.data.filter((r: ServiceRequest) => !['completed', 'cancelled'].includes(r.status)).length,
          matching: edgeData.data.filter((r: ServiceRequest) => r.status === 'matching').length,
          enRoute: edgeData.data.filter((r: ServiceRequest) => r.status === 'en_route').length,
          inProgress: edgeData.data.filter((r: ServiceRequest) => r.status === 'in_progress').length,
          completed: edgeData.data.filter((r: ServiceRequest) => r.status === 'completed').length,
          cancelled: edgeData.data.filter((r: ServiceRequest) => r.status === 'cancelled').length,
          disputed: edgeData.data.filter((r: ServiceRequest) => r.status === 'disputed').length,
        },
        total: edgeData.total ?? edgeData.data.length,
        limit,
        offset,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Edge Function getServiceRequests failed, attempting direct Supabase query:', err);
  }

  // 2. Fallback: Direct Supabase client query
  try {
    let q = supabase.from('service_requests').select('*', { count: 'exact' });

    if (search) {
      q = q.or(`description.ilike.%${search}%,location.ilike.%${search}%,provider_name.ilike.%${search}%`);
    }
    if (status && status !== 'all') {
      if (status === 'completed') {
        q = q.in('status', ['completed', 'service-completed', 'closed']);
      } else if (status === 'matching') {
        q = q.in('status', ['matching', 'searching', 'provider_found', 'new']);
      } else {
        q = q.eq('status', status);
      }
    }
    if (serviceType && serviceType !== 'all') {
      q = q.eq('service_type', serviceType);
    }
    if (providerId) q = q.eq('provider_id', providerId);
    if (customerId) q = q.eq('customer_id', customerId);

    q = q.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
    const { data: dbRequests, count, error: dbErr } = await q;

    if (!dbErr && dbRequests && dbRequests.length > 0) {
      const formatted: ServiceRequest[] = dbRequests.map((r) => ({
        id: r.id,
        customerId: r.customer_id,
        customerName: 'Customer',
        providerId: r.provider_id || undefined,
        providerName: r.provider_name || undefined,
        vehicleId: r.vehicle_id || '',
        vehicleInfo: 'Vehicle',
        status: normalizeStatus(r.status),
        serviceType: normalizeServiceType(r.service_type),
        problem: r.description || 'Service request',
        location: r.location || 'Lagos',
        createdAt: r.created_at,
        updatedAt: r.updated_at || r.created_at,
        amount: r.total_fee != null ? Number(r.total_fee) : undefined,
        paymentStatus: r.status === 'completed' || r.status === 'service-completed' ? 'released' : 'held',
        rating: r.overall_rating != null ? Number(r.overall_rating) : undefined,
      }));

      return {
        requests: formatted,
        stats: {
          total: count ?? formatted.length,
          active: formatted.filter((r) => !['completed', 'cancelled'].includes(r.status)).length,
          matching: formatted.filter((r) => r.status === 'matching').length,
          enRoute: formatted.filter((r) => r.status === 'en_route').length,
          inProgress: formatted.filter((r) => r.status === 'in_progress').length,
          completed: formatted.filter((r) => r.status === 'completed').length,
          cancelled: formatted.filter((r) => r.status === 'cancelled').length,
          disputed: formatted.filter((r) => r.status === 'disputed').length,
        },
        total: count ?? formatted.length,
        limit,
        offset,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Direct database query getServiceRequests failed, falling back to mock data:', err);
  }

  // 3. Fallback: Local mock data
  const filtered = MOCK_REQUESTS.filter((r) => {
    const matchSearch =
      !search ||
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.customerName.toLowerCase().includes(search.toLowerCase()) ||
      (r.providerName ?? '').toLowerCase().includes(search.toLowerCase()) ||
      r.problem.toLowerCase().includes(search.toLowerCase()) ||
      r.location.toLowerCase().includes(search.toLowerCase());

    const matchStatus = status === 'all' || r.status === status;
    const matchType = serviceType === 'all' || r.serviceType === serviceType;
    const matchProv = !providerId || r.providerId === providerId;
    const matchCust = !customerId || r.customerId === customerId;

    return matchSearch && matchStatus && matchType && matchProv && matchCust;
  });

  return {
    requests: filtered.slice(offset, offset + limit),
    stats: {
      total: MOCK_REQUESTS.length,
      active: MOCK_REQUESTS.filter((r) => !['completed', 'cancelled'].includes(r.status)).length,
      matching: MOCK_REQUESTS.filter((r) => r.status === 'matching').length,
      enRoute: MOCK_REQUESTS.filter((r) => r.status === 'en_route').length,
      inProgress: MOCK_REQUESTS.filter((r) => r.status === 'in_progress').length,
      completed: MOCK_REQUESTS.filter((r) => r.status === 'completed').length,
      cancelled: MOCK_REQUESTS.filter((r) => r.status === 'cancelled').length,
      disputed: MOCK_REQUESTS.filter((r) => r.status === 'disputed').length,
    },
    total: filtered.length,
    limit,
    offset,
    isLive: false,
  };
}

/**
 * Fetch a single service request by ID with full customer, provider, vehicle, timeline, and dispute info.
 */
export async function getServiceRequestById(id: string): Promise<ServiceRequestDetailResult> {
  // 1. Try backend Edge Function
  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(`service-requests?id=${id}`, {
      method: 'GET',
    });

    if (!edgeErr && edgeData?.data) {
      return {
        request: edgeData.data,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn(`Edge Function getServiceRequestById(${id}) failed, trying fallback:`, err);
  }

  // 2. Try direct Supabase query
  try {
    const { data: sr, error: srErr } = await supabase
      .from('service_requests')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!srErr && sr) {
      const [
        { data: userProfile },
        { data: providerData },
        { data: vehicleData },
        { data: eventsData },
      ] = await Promise.all([
        sr.customer_id
          ? supabase.from('user_profiles').select('name, email, phone').eq('id', sr.customer_id).maybeSingle()
          : Promise.resolve({ data: null }),
        sr.provider_id
          ? supabase.from('providers').select('business_name, business_phone, rating').eq('id', sr.provider_id).maybeSingle()
          : Promise.resolve({ data: null }),
        sr.vehicle_id
          ? supabase.from('vehicles').select('*').eq('id', sr.vehicle_id).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from('request_events').select('*').eq('request_id', id).order('created_at', { ascending: true }),
      ]);

      let vehicleInfo = 'Vehicle';
      if (vehicleData) {
        vehicleInfo = `${vehicleData.year || ''} ${vehicleData.make || ''} ${vehicleData.model || ''} (${vehicleData.plate_number || 'N/A'})`.trim();
      }

      const timeline: TimelineEvent[] = (eventsData || []).map((e: any) => ({
        id: e.id,
        eventType: e.event_type,
        status: normalizeStatus(e.status),
        actorId: e.actor_id,
        createdAt: e.created_at,
        description: e.event_type.replace(/_/g, ' '),
      }));

      const normStatus = normalizeStatus(sr.status);

      return {
        request: {
          id: sr.id,
          customerId: sr.customer_id,
          customerName: userProfile?.name || 'Customer',
          customerEmail: userProfile?.email || '',
          customerPhone: userProfile?.phone || 'N/A',
          providerId: sr.provider_id || undefined,
          providerName: sr.provider_name || providerData?.business_name || undefined,
          providerPhone: providerData?.business_phone || 'N/A',
          providerRating: providerData?.rating != null ? Number(providerData.rating) : undefined,
          vehicleId: sr.vehicle_id || '',
          vehicleInfo,
          vehicle: vehicleData ? {
            id: vehicleData.id,
            make: vehicleData.make || '',
            model: vehicleData.model || '',
            year: vehicleData.year ? Number(vehicleData.year) : undefined,
            plateNumber: vehicleData.plate_number || 'N/A',
            color: vehicleData.color || '',
          } : null,
          status: normStatus,
          serviceType: normalizeServiceType(sr.service_type),
          problem: sr.description || 'Service request',
          location: sr.location || 'Lagos',
          createdAt: sr.created_at,
          updatedAt: sr.updated_at || sr.created_at,
          amount: sr.total_fee != null ? Number(sr.total_fee) : undefined,
          paymentStatus: normStatus === 'completed' ? 'released' : 'held',
          rating: sr.overall_rating != null ? Number(sr.overall_rating) : undefined,
          timeline,
        },
        isLive: true,
      };
    }
  } catch (err) {
    console.warn(`Direct DB query getServiceRequestById(${id}) failed, falling back to mock:`, err);
  }

  // 3. Fallback to mock data
  const mockReq = MOCK_REQUESTS.find((r) => r.id === id) || MOCK_REQUESTS[0];
  return {
    request: {
      ...mockReq,
      customerEmail: 'customer@rydex.ng',
      customerPhone: '+234 803 456 7890',
      providerPhone: '+234 803 111 2222',
      timeline: [
        {
          id: 'ev-1',
          eventType: 'created',
          status: 'new',
          createdAt: mockReq.createdAt,
          description: 'Customer submitted service request',
        },
        ...(mockReq.providerName ? [{
          id: 'ev-2',
          eventType: 'accepted',
          status: 'accepted',
          createdAt: mockReq.createdAt,
          description: `${mockReq.providerName} accepted the request`,
        }] : []),
      ],
    },
    isLive: false,
  };
}

/**
 * Assign or reassign a provider to a service request
 */
export async function assignOrReassignProvider(
  requestId: string,
  providerId: string,
  action: 'assign' | 'reassign'
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('assign-provider', {
      method: 'POST',
      body: {
        request_id: requestId,
        provider_id: providerId,
        action,
      },
    });

    if (error) {
      return { success: false, error: error.message || `Failed to ${action} provider` };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error while assigning provider' };
  }
}

/**
 * Cancel a service request via backend Edge Function
 */
export async function cancelServiceRequest(
  requestId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('assign-provider', {
      method: 'POST',
      body: {
        request_id: requestId,
        action: 'cancel',
        reason,
      },
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to cancel service request' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error while cancelling service request' };
  }
}
