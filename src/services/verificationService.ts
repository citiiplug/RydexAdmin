import { supabase } from '@/lib/supabase';
import type { VerificationStatus } from '@/types';

export interface VerificationDocument {
  id: string;
  provider_id: string;
  doc_type: 'id_card' | 'drivers_license' | 'business_reg' | 'cac' | 'certification' | 'proof_of_address' | string;
  storage_path: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewer_id?: string | null;
  review_notes?: string | null;
  expires_at?: string | null;
  created_at: string;
  reviewed_at?: string | null;
}

export interface VerificationQueueItem {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  location: string;
  specialties: string[];
  experience: string;
  submittedAt: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string | null;
  verifiedAt?: string | null;
  avatarUrl?: string | null;
  documents: VerificationDocument[];
  docsSummary: {
    hasId: boolean;
    hasCac: boolean;
    hasCert: boolean;
    hasBank: boolean;
  };
}

export interface VerificationStats {
  pending: number;
  under_review: number;
  verified: number;
  rejected: number;
  requires_update: number;
  suspended: number;
  total: number;
}

export interface VerificationQueueResult {
  items: VerificationQueueItem[];
  stats: VerificationStats;
  total: number;
  isLive: boolean;
}

export type VerificationDecision = 'start_review' | 'approve' | 'reject' | 'request_update';

function formatExperienceYears(raw: unknown, fallback = '3–5 years'): string {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const str = String(raw).trim();
  if (str === '12') return '1–2 years';
  if (str === '35') return '3–5 years';
  if (str === '610') return '6–10 years';
  return `${str} years`;
}

const MOCK_QUEUE_FALLBACK: VerificationQueueItem[] = [
  {
    id: 'prov-new-001',
    name: 'Segun Adelowo',
    businessName: 'Segun Auto Electric',
    phone: '+234 805 777 8888',
    email: 'segun.auto@gmail.com',
    location: 'Surulere, Lagos',
    specialties: ['Auto Electrician', 'AC Specialist'],
    experience: '8 years',
    submittedAt: '2026-09-28',
    verificationStatus: 'pending',
    documents: [
      { id: 'doc-1', provider_id: 'prov-new-001', doc_type: 'id_card', storage_path: 'verification/drivers_license_segun.jpg', status: 'pending', created_at: '2026-09-28' },
      { id: 'doc-2', provider_id: 'prov-new-001', doc_type: 'certification', storage_path: 'verification/tech_cert_segun.pdf', status: 'pending', created_at: '2026-09-28' },
      { id: 'doc-3', provider_id: 'prov-new-001', doc_type: 'proof_of_address', storage_path: 'verification/utility_bill_surulere.jpg', status: 'pending', created_at: '2026-09-28' },
    ],
    docsSummary: { hasId: true, hasCac: false, hasCert: true, hasBank: true },
  },
  {
    id: 'prov-new-002',
    name: 'Biodun Akinwale',
    businessName: 'Biodun Mobile Workshop',
    phone: '+234 803 234 5678',
    email: 'biodun.workshop@gmail.com',
    location: 'Gbagada, Lagos',
    specialties: ['General Mechanic', 'Brake Specialist'],
    experience: '5 years',
    submittedAt: '2026-09-30',
    verificationStatus: 'pending',
    documents: [
      { id: 'doc-4', provider_id: 'prov-new-002', doc_type: 'id_card', storage_path: 'verification/national_id_biodun.jpg', status: 'pending', created_at: '2026-09-30' },
      { id: 'doc-5', provider_id: 'prov-new-002', doc_type: 'business_reg', storage_path: 'verification/cac_certificate_biodun.pdf', status: 'pending', created_at: '2026-09-30' },
      { id: 'doc-6', provider_id: 'prov-new-002', doc_type: 'proof_of_address', storage_path: 'verification/bank_statement_biodun.pdf', status: 'pending', created_at: '2026-09-30' },
    ],
    docsSummary: { hasId: true, hasCac: true, hasCert: false, hasBank: true },
  },
  {
    id: 'prov-new-003',
    name: 'Nneka Obi',
    businessName: 'Nneka Auto Care',
    phone: '+234 812 456 7890',
    email: 'nneka.auto@gmail.com',
    location: 'Asaba, Delta',
    specialties: ['Tyre Technician', 'Battery Specialist'],
    experience: '3 years',
    submittedAt: '2026-10-01',
    verificationStatus: 'under_review',
    documents: [
      { id: 'doc-7', provider_id: 'prov-new-003', doc_type: 'id_card', storage_path: 'verification/passport_nneka.jpg', status: 'pending', created_at: '2026-10-01' },
      { id: 'doc-8', provider_id: 'prov-new-003', doc_type: 'business_reg', storage_path: 'verification/cac_nneka.pdf', status: 'pending', created_at: '2026-10-01' },
      { id: 'doc-9', provider_id: 'prov-new-003', doc_type: 'certification', storage_path: 'verification/tyre_tech_cert.pdf', status: 'pending', created_at: '2026-10-01' },
      { id: 'doc-10', provider_id: 'prov-new-003', doc_type: 'proof_of_address', storage_path: 'verification/utility_asaba.jpg', status: 'pending', created_at: '2026-10-01' },
    ],
    docsSummary: { hasId: true, hasCac: true, hasCert: true, hasBank: true },
  },
];

function buildDocsSummary(docs: any[] = []) {
  return {
    hasId: docs.some((d) => ['id_card', 'drivers_license', 'id', 'national_id', 'passport'].includes(d.doc_type?.toLowerCase())),
    hasCac: docs.some((d) => ['business_reg', 'cac', 'certificate_of_incorporation'].includes(d.doc_type?.toLowerCase())),
    hasCert: docs.some((d) => ['certification', 'certificate', 'trade_cert', 'license'].includes(d.doc_type?.toLowerCase())),
    hasBank: docs.some((d) => ['proof_of_address', 'bank', 'bank_statement', 'utility_bill'].includes(d.doc_type?.toLowerCase())),
  };
}

/**
 * Fetch provider verification queue from backend Edge Function
 */
export async function getVerificationQueue(params?: {
  status?: string;
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<VerificationQueueResult> {
  const status = params?.status || 'all';
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;
  const search = params?.search?.trim() || '';

  const qParams = new URLSearchParams();
  if (status && status !== 'all') qParams.set('status', status);
  if (limit) qParams.set('limit', limit.toString());
  if (offset) qParams.set('offset', offset.toString());
  if (search) qParams.set('search', search);

  const fnPath = qParams.toString() ? `provider-verification?${qParams.toString()}` : 'provider-verification';

  try {
    const { data: edgeData, error: edgeErr } = await supabase.functions.invoke(fnPath, {
      method: 'GET',
    });

    if (!edgeErr && edgeData && Array.isArray(edgeData.data)) {
      const providersList: VerificationQueueItem[] = edgeData.data.map((p: any) => {
        const rawDocs = Array.isArray(p.verification_documents) ? p.verification_documents : [];
        const docs = [...rawDocs];
        if (p.id_document_url && !docs.some((d: any) => ['id_card', 'id_document', 'drivers_license', 'id', 'passport', 'nin', 'govt_id', 'government_id', 'national_id'].includes(d.doc_type?.toLowerCase()))) {
          docs.push({
            id: `${p.id}-id-front`,
            provider_id: p.id,
            doc_type: 'id_card',
            storage_path: p.id_document_url,
            status: p.id_verified ? 'approved' : 'pending',
            created_at: p.created_at || new Date().toISOString(),
          });
        }
        const specialties = Array.isArray(p.specialty)
          ? p.specialty
          : (p.specialty ? [p.specialty] : ['Automotive Specialist']);
        const serviceAreas = Array.isArray(p.service_areas) && p.service_areas.length > 0
          ? p.service_areas.join(', ')
          : 'Lagos, Nigeria';

        return {
          id: p.id,
          name: p.applicant_name || p.business_name || 'Provider Applicant',
          businessName: p.business_name || 'Automotive Services',
          phone: p.applicant_phone || p.business_phone || 'N/A',
          email: p.applicant_email || '',
          location: serviceAreas,
          specialties,
          experience: formatExperienceYears(p.experience_years, '3–5 years'),
          submittedAt: p.created_at ? p.created_at.split('T')[0] : '2026-10-01',
          verificationStatus: (p.verification_status || 'pending') as VerificationStatus,
          verificationNotes: p.verification_notes || null,
          verifiedAt: p.verified_at || null,
          avatarUrl: p.avatar_url || null,
          documents: docs,
          docsSummary: buildDocsSummary(docs),
        };
      });

      // Compute stats across statuses if not directly provided in payload
      const stats = edgeData.stats ?? {
        pending: providersList.filter((p) => p.verificationStatus === 'pending').length,
        under_review: providersList.filter((p) => p.verificationStatus === 'under_review').length,
        verified: providersList.filter((p) => p.verificationStatus === 'verified').length,
        rejected: providersList.filter((p) => p.verificationStatus === 'rejected').length,
        requires_update: providersList.filter((p) => p.verificationStatus === 'requires_update').length,
        suspended: providersList.filter((p) => (p as any).status === 'suspended').length,
        total: edgeData.total ?? providersList.length,
      };

      return {
        items: providersList,
        stats,
        total: edgeData.total ?? providersList.length,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Edge function provider-verification failed, falling back:', err);
  }

  // Fallback: Direct DB query
  try {
    let q = supabase
      .from('providers')
      .select('*, verification_documents(*)', { count: 'exact' })
      .order('created_at', { ascending: true });

    if (status && status !== 'all') {
      q = q.eq('verification_status', status);
    }

    const { data: dbData, count, error: dbErr } = await q;

    if (!dbErr && dbData && dbData.length > 0) {
      const formatted: VerificationQueueItem[] = dbData.map((p: any) => {
        const docs = Array.isArray(p.verification_documents) ? p.verification_documents : [];
        return {
          id: p.id,
          name: p.business_name || 'Provider Applicant',
          businessName: p.business_name || 'Automotive Services',
          phone: p.business_phone || 'N/A',
          email: '',
          location: Array.isArray(p.service_areas) && p.service_areas.length ? p.service_areas.join(', ') : 'Lagos',
          specialties: Array.isArray(p.specialty) ? p.specialty : ['Mechanic'],
          experience: formatExperienceYears(p.experience_years, '4 years'),
          submittedAt: p.created_at ? p.created_at.split('T')[0] : '2026-10-01',
          verificationStatus: (p.verification_status || 'pending') as VerificationStatus,
          verificationNotes: p.verification_notes || null,
          verifiedAt: p.verified_at || null,
          avatarUrl: p.avatar_url || null,
          documents: docs,
          docsSummary: buildDocsSummary(docs),
        };
      });

      return {
        items: formatted,
        stats: {
          pending: formatted.filter((p) => p.verificationStatus === 'pending').length,
          under_review: formatted.filter((p) => p.verificationStatus === 'under_review').length,
          verified: formatted.filter((p) => p.verificationStatus === 'verified').length,
          rejected: formatted.filter((p) => p.verificationStatus === 'rejected').length,
          requires_update: formatted.filter((p) => p.verificationStatus === 'requires_update').length,
          suspended: 0,
          total: count ?? formatted.length,
        },
        total: count ?? formatted.length,
        isLive: true,
      };
    }
  } catch (err) {
    console.warn('Direct DB query provider-verification failed:', err);
  }

  // Fallback to local mock data
  const filtered = MOCK_QUEUE_FALLBACK.filter((p) => status === 'all' || p.verificationStatus === status);
  return {
    items: filtered,
    stats: {
      pending: MOCK_QUEUE_FALLBACK.filter((p) => p.verificationStatus === 'pending').length,
      under_review: MOCK_QUEUE_FALLBACK.filter((p) => p.verificationStatus === 'under_review').length,
      verified: 0,
      rejected: 0,
      requires_update: 0,
      suspended: 0,
      total: MOCK_QUEUE_FALLBACK.length,
    },
    total: filtered.length,
    isLive: false,
  };
}

/**
 * Submit a decision on a provider's verification application
 */
export async function submitVerificationDecision(
  providerId: string,
  decision: VerificationDecision,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('provider-verification', {
      method: 'POST',
      body: {
        provider_id: providerId,
        decision,
        notes: notes || (decision === 'reject' ? 'Requirements not met' : decision === 'request_update' ? 'Additional documents needed' : undefined),
      },
    });

    if (error) {
      return { success: false, error: error.message || `Failed to submit ${decision} decision` };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error while submitting verification decision' };
  }
}
