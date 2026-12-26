// Rydex Admin: Provider Edge Function
// Supports:
//   GET /provider            -> paginated provider list with search & filters + summary stats
//   GET /provider?id=<uuid>  -> single provider by ID with verification documents & service history

import { serve, json, uuid, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin } from '../_shared/auth.ts';

serve(['GET'], async (req) => {
  const ctx = await requireAdmin(req, []);
  const url = new URL(req.url);
  const idParam = url.searchParams.get('id');

  // ─────────────────────────────────────────────────────────────
  // 1. Single Provider by ID
  // ─────────────────────────────────────────────────────────────
  if (idParam) {
    const providerId = uuid(idParam, 'id');

    const { data: provider, error: pErr } = await ctx.db
      .from('providers')
      .select('*')
      .eq('id', providerId)
      .maybeSingle();

    if (pErr) throw new HttpError(400, pErr.message);
    if (!provider) throw new HttpError(404, 'Provider not found');

    // Parallel fetch: user profile (personal details), verification documents, service requests
    const [
      { data: userProfile },
      { data: documents },
      { data: requests },
    ] = await Promise.all([
      ctx.db.from('user_profiles').select('id, name, email, phone').eq('id', providerId).maybeSingle(),
      ctx.db.from('verification_documents').select('*').eq('provider_id', providerId).order('created_at', { ascending: false }),
      ctx.db.from('service_requests').select('*').eq('provider_id', providerId).order('created_at', { ascending: false }).limit(50),
    ]);

    const validReqs = requests || [];
    const completedReqs = validReqs.filter(
      (r) => r.status === 'completed' || r.status === 'service-completed'
    );
    const cancelledReqs = validReqs.filter((r) => r.status === 'cancelled');

    const totalJobs = validReqs.length;
    const completedCount = completedReqs.length || Number(provider.completed_jobs) || 0;
    const cancelledCount = cancelledReqs.length;
    const totalEarnings = completedReqs.reduce((sum, r) => sum + (Number(r.total_fee) || 0), 0);

    const rated = completedReqs.filter((r) => r.overall_rating != null);
    const avgRating = rated.length > 0
      ? rated.reduce((s, r) => s + Number(r.overall_rating), 0) / rated.length
      : Number(provider.rating) || 0;

    // Derived status
    let status = 'active';
    if (!provider.is_active || provider.suspended_reason) {
      status = 'suspended';
    } else if (provider.verification_status === 'rejected') {
      status = 'rejected';
    } else if (provider.verification_status === 'pending' || provider.verification_status === 'under_review') {
      status = 'pending';
    }

    const formattedDocuments = (documents || []).map((d) => ({
      id: d.id,
      docType: d.doc_type,
      storagePath: d.storage_path,
      status: d.status,
      reviewerId: d.reviewer_id,
      reviewNotes: d.review_notes,
      expiresAt: d.expires_at,
      createdAt: d.created_at,
      reviewedAt: d.reviewed_at,
    }));

    const formattedRequests = validReqs.map((r) => ({
      id: r.id,
      customerId: r.customer_id,
      vehicleId: r.vehicle_id,
      serviceType: r.service_type || 'quick_repair',
      problem: r.description || (Array.isArray(r.problem_categories) && r.problem_categories.length ? r.problem_categories.join(', ') : 'Service request'),
      location: r.location || 'Lagos',
      amount: r.total_fee != null ? Number(r.total_fee) : undefined,
      status: r.status,
      rating: r.overall_rating != null ? Number(r.overall_rating) : undefined,
      completionNotes: r.completion_notes,
      createdAt: r.created_at,
      completedAt: r.completed_at,
    }));

    return json({
      data: {
        id: provider.id,
        businessName: provider.business_name || 'Unnamed Business',
        localGovernmentArea: provider.local_government_area || null,
        termsVersion: provider.terms_version || null,
        termsAcceptedAt: provider.terms_accepted_at || null,
        name: userProfile?.name || provider.business_name || 'Provider',
        email: userProfile?.email || '',
        phone: provider.business_phone || userProfile?.phone || 'N/A',
        specialties: Array.isArray(provider.specialty) ? provider.specialty : (provider.specialty ? [provider.specialty] : []),
        bio: provider.bio || '',
        experienceYears: Number(provider.experience_years) || 0,
        serviceAreas: Array.isArray(provider.service_areas) ? provider.service_areas : [],
        isVerified: Boolean(provider.is_verified),
        isOnline: Boolean(provider.is_online),
        isActive: provider.is_active !== false,
        status,
        availabilityStatus: provider.availability_status || (provider.is_online ? 'online' : 'offline'),
        verificationStatus: provider.verification_status || 'pending',
        verificationNotes: provider.verification_notes,
        verifiedAt: provider.verified_at,
        verifiedBy: provider.verified_by,
        suspendedReason: provider.suspended_reason,
        rating: Math.round(avgRating * 10) / 10,
        totalJobs,
        completedJobs: completedCount,
        cancelledJobs: cancelledCount,
        totalEarnings,
        avatarUrl: provider.avatar_url,
        currentLocation: provider.current_lat && provider.current_lng ? {
          lat: provider.current_lat,
          lng: provider.current_lng,
          updatedAt: provider.location_updated_at,
        } : null,
        documents: formattedDocuments,
        serviceHistory: formattedRequests,
        createdAt: provider.created_at,
        updatedAt: provider.updated_at,
      },
    });
  }

  // ─────────────────────────────────────────────────────────────
  // 2. Provider List with Search & Filtering
  // ─────────────────────────────────────────────────────────────
  const { limit, offset } = pagination(url);
  const search = url.searchParams.get('search')?.trim().replace(/[,()%]/g, ' ');
  const status = url.searchParams.get('status')?.trim();
  const verificationStatus = url.searchParams.get('verification_status')?.trim();

  let q = ctx.db
    .from('providers')
    .select('*', { count: 'exact' });

  if (search) {
    q = q.or(`business_name.ilike.%${search}%,business_phone.ilike.%${search}%,bio.ilike.%${search}%,local_government_area.ilike.%${search}%`);
  }

  if (verificationStatus && verificationStatus !== 'all') {
    q = q.eq('verification_status', verificationStatus);
  }

  if (status && status !== 'all') {
    if (status === 'online') {
      q = q.eq('is_online', true);
    } else if (status === 'offline') {
      q = q.eq('is_online', false);
    } else if (status === 'suspended') {
      q = q.or('is_active.eq.false,suspended_reason.not.is.null');
    } else if (status === 'active') {
      q = q.eq('is_active', true);
    } else if (['pending', 'verified', 'rejected', 'under_review'].includes(status)) {
      q = q.eq('verification_status', status);
    }
  }

  q = q.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
  const { data: providerRows, count, error: qErr } = await q;
  if (qErr) throw new HttpError(400, qErr.message);

  // Summary headline counts for status badges
  const [
    { count: totalCount },
    { count: activeCount },
    { count: verifiedCount },
    { count: pendingCount },
    { count: onlineCount },
    { count: suspendedCount },
  ] = await Promise.all([
    ctx.db.from('providers').select('id', { count: 'exact', head: true }),
    ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('is_active', true),
    ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('is_verified', true),
    ctx.db.from('providers').select('id', { count: 'exact', head: true }).in('verification_status', ['pending', 'under_review']),
    ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('is_online', true),
    ctx.db.from('providers').select('id', { count: 'exact', head: true }).eq('is_active', false),
  ]);

  const stats = {
    total: totalCount ?? 0,
    active: activeCount ?? 0,
    verified: verifiedCount ?? 0,
    pending: pendingCount ?? 0,
    online: onlineCount ?? 0,
    suspended: suspendedCount ?? 0,
  };

  const validRows = providerRows || [];
  const providerIds = validRows.map((p) => p.id).filter(Boolean);

  let profilesMap = new Map<string, any>();
  let docsMap = new Map<string, number>();

  if (providerIds.length > 0) {
    const [{ data: userProfiles }, { data: docs }] = await Promise.all([
      ctx.db.from('user_profiles').select('id, name, email, phone').in('id', providerIds),
      ctx.db.from('verification_documents').select('id, provider_id').in('provider_id', providerIds),
    ]);

    for (const u of userProfiles || []) {
      profilesMap.set(u.id, u);
    }

    for (const d of docs || []) {
      const prev = docsMap.get(d.provider_id) || 0;
      docsMap.set(d.provider_id, prev + 1);
    }
  }

  const providers = validRows.map((p) => {
    const u = profilesMap.get(p.id);
    const docCount = docsMap.get(p.id) || 0;

    let derivedStatus = 'active';
    if (!p.is_active || p.suspended_reason) {
      derivedStatus = 'suspended';
    } else if (p.verification_status === 'rejected') {
      derivedStatus = 'rejected';
    } else if (p.verification_status === 'pending' || p.verification_status === 'under_review') {
      derivedStatus = 'pending';
    }

    return {
      id: p.id,
      businessName: p.business_name || 'Unnamed Business',
      localGovernmentArea: p.local_government_area || null,
      termsVersion: p.terms_version || null,
      termsAcceptedAt: p.terms_accepted_at || null,
      name: u?.name || p.business_name || 'Provider',
      email: u?.email || '',
      phone: p.business_phone || u?.phone || 'N/A',
      specialties: Array.isArray(p.specialty) ? p.specialty : (p.specialty ? [p.specialty] : []),
      status: derivedStatus,
      verificationStatus: p.verification_status || 'pending',
      rating: Number(p.rating) || 0,
      completedJobs: Number(p.completed_jobs) || 0,
      isVerified: Boolean(p.is_verified),
      isOnline: Boolean(p.is_online),
      isActive: p.is_active !== false,
      availabilityStatus: p.availability_status || (p.is_online ? 'online' : 'offline'),
      experienceYears: Number(p.experience_years) || 0,
      serviceAreas: Array.isArray(p.service_areas) ? p.service_areas : [],
      documentsCount: docCount,
      avatarUrl: p.avatar_url,
      createdAt: p.created_at,
    };
  });

  return json({
    data: providers,
    stats,
    total: count ?? providers.length,
    limit,
    offset,
  });
});