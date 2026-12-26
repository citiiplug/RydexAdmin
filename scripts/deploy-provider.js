// Deploy script for provider Edge Function
import process from 'node:process';

const token = process.env.SUPABASE_ACCESS_TOKEN || 'sbp_fce8dfc8475b931c85a9f4e9c3ccd59717946979';
const project = process.env.SUPABASE_PROJECT_ID || 'axdzpemhvtnshjivczeu';

const functionCode = `
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

async function requireAdmin(req) {
  const authHeader = req.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\\s+/i, '');
  if (!token) throw new HttpError(401, 'Unauthorized');

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || serviceKey;

  const authRes = await fetch(supabaseUrl + '/auth/v1/user', {
    headers: {
      'apikey': anonKey,
      'Authorization': 'Bearer ' + token,
    },
  });

  if (!authRes.ok) throw new HttpError(401, 'Unauthorized: invalid or expired session');
  const user = await authRes.json();
  if (!user || !user.id) throw new HttpError(401, 'Unauthorized');

  const adminRes = await fetch(
    supabaseUrl + '/rest/v1/admin_users?id=eq.' + user.id + '&is_active=eq.true&select=id,name,email,role,is_active',
    {
      headers: {
        'apikey': serviceKey,
        'Authorization': 'Bearer ' + serviceKey,
      },
    }
  );

  const adminUsers = await adminRes.json();
  if (!Array.isArray(adminUsers) || adminUsers.length === 0) {
    throw new HttpError(403, 'Forbidden: active admin account required');
  }

  const admin = adminUsers[0];
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
  return { caller: admin, ip, supabaseUrl, serviceKey };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function uuid(v, name) {
  if (typeof v !== 'string' || !UUID_RE.test(v)) throw new HttpError(400, name + ' must be a valid UUID');
  return v;
}

function pagination(url) {
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit') ?? '25', 10) || 25, 1), 100);
  const offset = Math.max(parseInt(url.searchParams.get('offset') ?? '0', 10) || 0, 0);
  return { limit, offset };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405);

  try {
    const { supabaseUrl, serviceKey } = await requireAdmin(req);
    const url = new URL(req.url);
    const idParam = url.searchParams.get('id');

    const restHeaders = {
      'apikey': serviceKey,
      'Authorization': 'Bearer ' + serviceKey,
      'Content-Type': 'application/json',
    };

    // ─────────────────────────────────────────────────────────────
    // 1. Single Provider by ID
    // ─────────────────────────────────────────────────────────────
    if (idParam) {
      const providerId = uuid(idParam, 'id');

      const provRes = await fetch(
        supabaseUrl + '/rest/v1/providers?id=eq.' + providerId + '&select=*',
        { headers: restHeaders }
      );
      const providers = await provRes.json();
      if (!Array.isArray(providers) || providers.length === 0) {
        throw new HttpError(404, 'Provider not found');
      }
      const provider = providers[0];

      // Fetch user profile, verification documents, and service requests in parallel
      const [userRes, docRes, reqRes] = await Promise.all([
        fetch(
          supabaseUrl + '/rest/v1/user_profiles?id=eq.' + providerId + '&select=id,name,email,phone',
          { headers: restHeaders }
        ),
        fetch(
          supabaseUrl + '/rest/v1/verification_documents?provider_id=eq.' + providerId + '&order=created_at.desc&select=*',
          { headers: restHeaders }
        ),
        fetch(
          supabaseUrl + '/rest/v1/service_requests?provider_id=eq.' + providerId + '&order=created_at.desc&limit=50&select=*',
          { headers: restHeaders }
        ),
      ]);

      const [userProfiles, documents, requests] = await Promise.all([
        userRes.json(),
        docRes.json(),
        reqRes.json(),
      ]);

      const userProfile = Array.isArray(userProfiles) ? userProfiles[0] : null;
      const validReqs = Array.isArray(requests) ? requests : [];
      const validDocs = Array.isArray(documents) ? documents : [];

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

      let status = 'active';
      if (!provider.is_active || provider.suspended_reason) {
        status = 'suspended';
      } else if (provider.verification_status === 'rejected') {
        status = 'rejected';
      } else if (provider.verification_status === 'pending' || provider.verification_status === 'under_review') {
        status = 'pending';
      }

      const formattedDocuments = validDocs.map((d) => ({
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
    const search = url.searchParams.get('search')?.trim();
    const status = url.searchParams.get('status')?.trim();
    const verificationStatus = url.searchParams.get('verification_status')?.trim();

    const queryParts = [
      'select=*',
      'order=created_at.desc',
      'limit=' + limit,
      'offset=' + offset,
    ];

    if (search) {
      queryParts.push('or=(business_name.ilike.*' + encodeURIComponent(search) + '*,business_phone.ilike.*' + encodeURIComponent(search) + '*,bio.ilike.*' + encodeURIComponent(search) + '*)');
    }

    if (verificationStatus && verificationStatus !== 'all') {
      queryParts.push('verification_status=eq.' + encodeURIComponent(verificationStatus));
    }

    if (status && status !== 'all') {
      if (status === 'online') {
        queryParts.push('is_online=eq.true');
      } else if (status === 'offline') {
        queryParts.push('is_online=eq.false');
      } else if (status === 'suspended') {
        queryParts.push('is_active=eq.false');
      } else if (status === 'active') {
        queryParts.push('is_active=eq.true');
      } else if (['pending', 'verified', 'rejected', 'under_review'].includes(status)) {
        queryParts.push('verification_status=eq.' + encodeURIComponent(status));
      }
    }

    const listUrl = supabaseUrl + '/rest/v1/providers?' + queryParts.join('&');
    const [listRes, totRes, actRes, verRes, pendRes, onRes, suspRes] = await Promise.all([
      fetch(listUrl, { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/providers?select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/providers?is_active=eq.true&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/providers?is_verified=eq.true&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/providers?verification_status=in.(pending,under_review)&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/providers?is_online=eq.true&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/providers?is_active=eq.false&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
    ]);

    const providerRows = await listRes.json();
    const parseCount = (res) => {
      const cr = res.headers.get('content-range');
      if (!cr) return 0;
      const totalPart = cr.split('/')[1];
      return totalPart ? parseInt(totalPart, 10) || 0 : 0;
    };

    const totalCount = parseCount(listRes);
    const stats = {
      total: parseCount(totRes),
      active: parseCount(actRes),
      verified: parseCount(verRes),
      pending: parseCount(pendRes),
      online: parseCount(onRes),
      suspended: parseCount(suspRes),
    };

    const validRows = Array.isArray(providerRows) ? providerRows : [];
    const providerIds = validRows.map((p) => p.id).filter(Boolean);

    let profilesMap = new Map();
    let docsMap = new Map();

    if (providerIds.length > 0) {
      const idFilter = 'in.(' + providerIds.join(',') + ')';
      const [usersRes, docsRes] = await Promise.all([
        fetch(
          supabaseUrl + '/rest/v1/user_profiles?id=' + idFilter + '&select=id,name,email,phone',
          { headers: restHeaders }
        ),
        fetch(
          supabaseUrl + '/rest/v1/verification_documents?provider_id=' + idFilter + '&select=id,provider_id',
          { headers: restHeaders }
        ),
      ]);

      const users = await usersRes.json();
      const docs = await docsRes.json();

      if (Array.isArray(users)) {
        for (const u of users) {
          profilesMap.set(u.id, u);
        }
      }

      if (Array.isArray(docs)) {
        for (const d of docs) {
          const prev = docsMap.get(d.provider_id) || 0;
          docsMap.set(d.provider_id, prev + 1);
        }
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
      total: totalCount || providers.length,
      limit,
      offset,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return json({ error: err.message, details: err.details }, err.status);
    }
    console.error('Unhandled error in provider edge function:', err);
    return json({ error: 'Internal server error' }, 500);
  }
});
`;

async function deploy() {
  console.log('🚀 Deploying provider Edge Function to Supabase project:', project);

  // Check if provider function already exists
  const checkRes = await fetch(`https://api.supabase.com/v1/projects/${project}/functions/provider`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });

  const method = checkRes.status === 404 ? 'POST' : 'PATCH';
  const url = method === 'POST'
    ? `https://api.supabase.com/v1/projects/${project}/functions`
    : `https://api.supabase.com/v1/projects/${project}/functions/provider`;

  const payload = method === 'POST'
    ? { slug: 'provider', name: 'provider', body: functionCode, verify_jwt: true }
    : { body: functionCode, verify_jwt: true };

  const res = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error('❌ Failed to deploy provider function:', data);
    process.exit(1);
  }
  console.log('✅ Successfully deployed provider function version:', data.version, 'Status:', data.status);
}

deploy().catch(console.error);
