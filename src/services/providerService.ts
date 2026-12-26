import { supabase } from '@/lib/supabase';
import { normalizeStatus, normalizeServiceType } from '@/lib/utils';
import type { Provider, ProviderStatus, ServiceRequest, VerificationStatus } from '@/types';
import { MOCK_PROVIDERS, MOCK_REQUESTS } from '@/data/mockData';

export interface ProviderFilterParams {
  search?: string;
  status?: string;
  verificationStatus?: string;
  limit?: number;
  offset?: number;
}

export interface ProviderStats {
  total: number;
  active: number;
  verified: number;
  pending: number;
  online: number;
  suspended: number;
}

export interface ProviderListResult {
  providers: Provider[];
  stats: ProviderStats;
  total: number;
  limit: number;
  offset: number;
  isLive: boolean;
}

export interface VerificationDocument {
  id: string;
  docType: string;
  storagePath: string;
  status: string;
  reviewerId?: string | null;
  reviewNotes?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface DetailedProvider extends Provider {
  bio?: string;
  experienceYears?: number;
  serviceAreas?: string[];
  documents?: VerificationDocument[];
  serviceHistory?: ServiceRequest[];
  currentLocation?: {
    lat: number;
    lng: number;
    updatedAt?: string;
  } | null;
  verificationNotes?: string | null;
  suspendedReason?: string | null;
}

export interface ProviderDetailResult {
  provider: DetailedProvider;
  isLive: boolean;
}

/**
 * Fetch paginated list of providers with search and status filtering.
 * Tries Edge Function first; falls back to direct database query or mock data.
 */
export async function getProviders(params?: ProviderFilterParams): Promise<ProviderListResult> {
  const search = params?.search?.trim() || '';
  const status = params?.status || 'all';
  const verificationStatus = params?.verificationStatus || 'all';
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;

  const queryParams = new URLSearchParams();
  if (search) queryParams.set('search', search);
  if (status && status !== 'all') queryParams.set('status', status);
  if (verificationStatus && verificationStatus !== 'all') {
    queryParams.set('verification_status', verificationStatus);
  }
  if (limit) queryParams.set('limit', limit.toString());
  if (offset) queryParams.set('offset', offset.toString());

  const fnPath = queryParams.toString() ? `provider?${queryParams.toString()}` : 'provider';

  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(fnPath, {
      method: 'GET',
    });

    if (!edgeErr && edgeData && Array.isArray(edgeData.data)) {
      const formatted: Provider[] = edgeData.data.map((p: any) => ({
        id: p.id,
        name: p.name || p.businessName || 'Provider',
        businessName: p.businessName,
        localGovernmentArea: p.localGovernmentArea || null,
        termsVersion: p.termsVersion || null,
        termsAcceptedAt: p.termsAcceptedAt || null,
        email: p.email || '',
        phone: p.phone || 'N/A',
        status: (p.status || 'active') as ProviderStatus,
        verificationStatus: (p.verificationStatus || 'pending') as VerificationStatus,
        specialties: Array.isArray(p.specialties) ? p.specialties : [],
        rating: Number(p.rating) || 0,
        totalJobs: Number(p.completedJobs) || 0,
        completedJobs: Number(p.completedJobs) || 0,
        cancelledJobs: 0,
        acceptanceRate: 98,
        avgResponseTime: '8 min',
        avgArrivalTime: '22 min',
        totalEarnings: 0,
        location: Array.isArray(p.serviceAreas) && p.serviceAreas.length ? p.serviceAreas.join(', ') : 'Lagos',
        joinedAt: p.createdAt || new Date().toISOString(),
        isOnline: Boolean(p.isOnline),
        isActive: typeof p.isActive === 'boolean' ? p.isActive : p.status !== 'suspended',
        isFlagged: typeof p.isFlagged === 'boolean' ? p.isFlagged : p.status === 'suspended' && p.isActive !== false,
        disputes: 0,
        complaints: 0,
      }));

      return {
        providers: formatted,
        stats: edgeData.stats ?? {
          total: formatted.length,
          active: formatted.filter((p) => p.status === 'active').length,
          verified: formatted.filter((p) => p.verificationStatus === 'verified').length,
          pending: formatted.filter((p) => p.verificationStatus === 'pending').length,
          online: formatted.filter((p) => p.isOnline).length,
          suspended: formatted.filter((p) => p.status === 'suspended').length,
        },
        total: edgeData.total ?? formatted.length,
        limit,
        offset,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Edge Function getProviders failed, attempting direct Supabase query:', err);
  }

  // Fallback 1: Direct Supabase client query
  try {
    let q = supabase.from('providers').select('*', { count: 'exact' });
    if (search) {
      q = q.or(`business_name.ilike.%${search}%,business_phone.ilike.%${search}%,bio.ilike.%${search}%`);
    }
    if (verificationStatus && verificationStatus !== 'all') {
      q = q.eq('verification_status', verificationStatus);
    }
    q = q.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
    const { data: dbProviders, count, error: dbErr } = await q;

    if (!dbErr && dbProviders && dbProviders.length > 0) {
      const formatted: Provider[] = dbProviders.map((p) => ({
        id: p.id,
        name: p.business_name || 'Provider',
        businessName: p.business_name,
        localGovernmentArea: p.local_government_area || null,
        termsVersion: p.terms_version || null,
        termsAcceptedAt: p.terms_accepted_at || null,
        email: '',
        phone: p.business_phone || 'N/A',
        status: (p.is_active === false ? 'suspended' : 'active') as ProviderStatus,
        verificationStatus: (p.verification_status || 'pending') as VerificationStatus,
        specialties: Array.isArray(p.specialty) ? p.specialty : [p.specialty].filter(Boolean),
        rating: Number(p.rating) || 0,
        totalJobs: Number(p.completed_jobs) || 0,
        completedJobs: Number(p.completed_jobs) || 0,
        cancelledJobs: 0,
        acceptanceRate: 95,
        avgResponseTime: '10 min',
        avgArrivalTime: '25 min',
        totalEarnings: 0,
        location: Array.isArray(p.service_areas) ? p.service_areas.join(', ') : 'Lagos',
        joinedAt: p.created_at,
        isOnline: Boolean(p.is_online),
        isActive: p.is_active !== false,
        isFlagged: typeof p.suspended_reason === 'string' && p.suspended_reason.startsWith('FLAGGED:'),
        disputes: 0,
        complaints: 0,
      }));

      return {
        providers: formatted,
        stats: {
          total: count ?? formatted.length,
          active: formatted.filter((p) => p.status === 'active').length,
          verified: formatted.filter((p) => p.verificationStatus === 'verified').length,
          pending: formatted.filter((p) => p.verificationStatus === 'pending').length,
          online: formatted.filter((p) => p.isOnline).length,
          suspended: formatted.filter((p) => p.status === 'suspended').length,
        },
        total: count ?? formatted.length,
        limit,
        offset,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Direct database query getProviders failed, falling back to mock data:', err);
  }

  // Fallback 2: Local mock data
  const filtered = MOCK_PROVIDERS.filter((p) => {
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search) ||
      (p.businessName ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === 'all' || p.status === status;
    return matchesSearch && matchesStatus;
  });

  return {
    providers: filtered.slice(offset, offset + limit),
    stats: {
      total: MOCK_PROVIDERS.length,
      active: MOCK_PROVIDERS.filter((p) => p.status === 'active').length,
      verified: MOCK_PROVIDERS.filter((p) => p.verificationStatus === 'verified').length,
      pending: MOCK_PROVIDERS.filter((p) => p.verificationStatus === 'pending').length,
      online: MOCK_PROVIDERS.filter((p) => p.isOnline).length,
      suspended: MOCK_PROVIDERS.filter((p) => p.status === 'suspended').length,
    },
    total: filtered.length,
    limit,
    offset,
    isLive: false,
  };
}

/**
 * Fetch a single provider by ID with verification documents and service history.
 */
export async function getProviderById(id: string): Promise<ProviderDetailResult> {
  // 1. Try backend Edge Function
  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(`provider?id=${id}`, {
      method: 'GET',
    });

    if (!edgeErr && edgeData?.data) {
      const p = edgeData.data;
      const formatted: DetailedProvider = {
        id: p.id,
        name: p.name || p.businessName || 'Provider',
        businessName: p.businessName,
        localGovernmentArea: p.localGovernmentArea || null,
        termsVersion: p.termsVersion || null,
        termsAcceptedAt: p.termsAcceptedAt || null,
        email: p.email || '',
        phone: p.phone || 'N/A',
        status: (p.status || 'active') as ProviderStatus,
        verificationStatus: (p.verificationStatus || 'pending') as VerificationStatus,
        specialties: Array.isArray(p.specialties) ? p.specialties : [],
        rating: Number(p.rating) || 0,
        totalJobs: Number(p.totalJobs) || 0,
        completedJobs: Number(p.completedJobs) || 0,
        cancelledJobs: Number(p.cancelledJobs) || 0,
        acceptanceRate: 98,
        avgResponseTime: '8 min',
        avgArrivalTime: '22 min',
        totalEarnings: Number(p.totalEarnings) || 0,
        location: Array.isArray(p.serviceAreas) && p.serviceAreas.length ? p.serviceAreas.join(', ') : 'Lagos',
        joinedAt: p.createdAt || new Date().toISOString(),
        isOnline: Boolean(p.isOnline),
        isActive: typeof p.isActive === 'boolean' ? p.isActive : p.status !== 'suspended',
        isFlagged: typeof p.suspendedReason === 'string'
          ? p.suspendedReason.startsWith('FLAGGED:')
          : p.status === 'suspended' && p.isActive !== false,
        disputes: 0,
        complaints: 0,
        bio: p.bio,
        experienceYears: p.experienceYears,
        serviceAreas: p.serviceAreas,
        documents: p.documents || [],
        serviceHistory: (p.serviceHistory || []).map((r: any) => ({
          id: r.id,
          customerId: r.customerId,
          customerName: r.customerName || 'Customer',
          providerId: p.id,
          providerName: p.businessName || p.name,
          vehicleId: r.vehicleId || '',
          vehicleInfo: '',
          status: normalizeStatus(r.status),
          serviceType: normalizeServiceType(r.serviceType),
          problem: r.problem || 'Service request',
          location: r.location || 'Lagos',
          createdAt: r.createdAt,
          updatedAt: r.createdAt,
          amount: r.amount,
          rating: r.rating,
        })),
        currentLocation: p.currentLocation,
        verificationNotes: p.verificationNotes,
        suspendedReason: p.suspendedReason,
      };

      return {
        provider: formatted,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn(`Edge Function getProviderById(${id}) failed, trying fallback:`, err);
  }

  // 2. Direct database query fallback
  try {
    const { data: p, error: pErr } = await supabase
      .from('providers')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!pErr && p) {
      const [{ data: userProfile }, { data: docs }, { data: requests }] = await Promise.all([
        supabase.from('user_profiles').select('name, email, phone').eq('id', id).maybeSingle(),
        supabase.from('verification_documents').select('*').eq('provider_id', id).order('created_at', { ascending: false }),
        supabase.from('service_requests').select('*').eq('provider_id', id).order('created_at', { ascending: false }).limit(20),
      ]);

      const formatted: DetailedProvider = {
        id: p.id,
        name: userProfile?.name || p.business_name || 'Provider',
        businessName: p.business_name,
        localGovernmentArea: p.local_government_area || null,
        termsVersion: p.terms_version || null,
        termsAcceptedAt: p.terms_accepted_at || null,
        email: userProfile?.email || '',
        phone: p.business_phone || userProfile?.phone || 'N/A',
        status: (p.is_active === false ? 'suspended' : 'active') as ProviderStatus,
        verificationStatus: (p.verification_status || 'pending') as VerificationStatus,
        specialties: Array.isArray(p.specialty) ? p.specialty : [p.specialty].filter(Boolean),
        rating: Number(p.rating) || 0,
        totalJobs: Number(p.completed_jobs) || 0,
        completedJobs: Number(p.completed_jobs) || 0,
        cancelledJobs: 0,
        acceptanceRate: 96,
        avgResponseTime: '10 min',
        avgArrivalTime: '25 min',
        totalEarnings: 0,
        location: Array.isArray(p.service_areas) ? p.service_areas.join(', ') : 'Lagos',
        joinedAt: p.created_at,
        isOnline: Boolean(p.is_online),
        isActive: p.is_active !== false,
        isFlagged: typeof p.suspended_reason === 'string' && p.suspended_reason.startsWith('FLAGGED:'),
        disputes: 0,
        complaints: 0,
        bio: p.bio,
        experienceYears: p.experience_years,
        serviceAreas: p.service_areas,
        documents: (docs || []).map((d) => ({
          id: d.id,
          docType: d.doc_type,
          storagePath: d.storage_path,
          status: d.status,
          reviewerId: d.reviewer_id,
          reviewNotes: d.review_notes,
          expiresAt: d.expires_at,
          createdAt: d.created_at,
          reviewedAt: d.reviewed_at,
        })),
        serviceHistory: (requests || []).map((r) => ({
          id: r.id,
          customerId: r.customer_id,
          customerName: 'Customer',
          providerId: p.id,
          providerName: p.business_name,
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
        })),
      };

      return {
        provider: formatted,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn(`Direct DB query getProviderById(${id}) failed, falling back to mock data:`, err);
  }

  // 3. Fallback to mock data
  const mockProvider = MOCK_PROVIDERS.find((p) => p.id === id) || MOCK_PROVIDERS[0];
  const mockJobs = MOCK_REQUESTS.filter((r) => r.providerId === mockProvider.id);

  return {
    provider: {
      ...mockProvider,
      serviceHistory: mockJobs,
      documents: [],
    },
    isLive: false,
  };
}

/**
 * Update a provider's account status (suspend, reactivate, or flag)
 * Calls the backend account-status Edge Function with audit logging.
 */
export async function updateProviderStatus(
  id: string,
  action: 'suspend' | 'reactivate' | 'flag',
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('account-status', {
      method: 'POST',
      body: {
        target: 'provider',
        action,
        id,
        reason: action !== 'reactivate' ? reason || `${action} action initiated by admin` : undefined,
      },
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to update provider status' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error while updating provider status' };
  }
}
