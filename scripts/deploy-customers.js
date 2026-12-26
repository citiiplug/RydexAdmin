// Standalone deploy script for customers Edge Function using native Supabase REST calls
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

  // 1. Verify caller user token with Supabase Auth
  const authRes = await fetch(supabaseUrl + '/auth/v1/user', {
    headers: {
      'apikey': anonKey,
      'Authorization': 'Bearer ' + token,
    },
  });

  if (!authRes.ok) throw new HttpError(401, 'Unauthorized: invalid or expired session');
  const user = await authRes.json();
  if (!user || !user.id) throw new HttpError(401, 'Unauthorized');

  // 2. Verify admin permissions in public.admin_users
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
    // 1. Single Customer by ID
    // ─────────────────────────────────────────────────────────────
    if (idParam) {
      const customerId = uuid(idParam, 'id');

      // Fetch customer profile
      const profRes = await fetch(
        supabaseUrl + '/rest/v1/customer_profiles?id=eq.' + customerId + '&select=*',
        { headers: restHeaders }
      );
      const profiles = await profRes.json();
      if (!Array.isArray(profiles) || profiles.length === 0) {
        throw new HttpError(404, 'Customer not found');
      }
      const profile = profiles[0];

      // Parallel fetch: vehicles, service requests
      const [vehRes, reqRes] = await Promise.all([
        fetch(
          supabaseUrl + '/rest/v1/vehicles?user_id=eq.' + customerId + '&order=created_at.desc&select=*',
          { headers: restHeaders }
        ),
        fetch(
          supabaseUrl + '/rest/v1/service_requests?customer_id=eq.' + customerId + '&order=created_at.desc&select=*',
          { headers: restHeaders }
        ),
      ]);

      const vehicles = await vehRes.json();
      const requests = await reqRes.json();

      // Check disputes if there are requests
      let disputesCount = 0;
      const validReqs = Array.isArray(requests) ? requests : [];
      const reqIds = validReqs.map((r) => r.id).filter(Boolean);
      if (reqIds.length > 0) {
        const dRes = await fetch(
          supabaseUrl + '/rest/v1/disputes?request_id=in.(' + reqIds.join(',') + ')&select=id',
          { headers: { ...restHeaders, 'Prefer': 'count=exact' } }
        );
        const cr = dRes.headers.get('content-range');
        if (cr) {
          const totalDisputes = parseInt(cr.split('/')[1] || '0', 10);
          if (!isNaN(totalDisputes)) disputesCount = totalDisputes;
        }
      }

      const totalJobs = validReqs.length;
      const totalSpent = validReqs.reduce((sum, r) => sum + (Number(r.total_fee) || 0), 0);
      const rated = validReqs.filter((r) => r.overall_rating != null);
      const rating = rated.length > 0
        ? rated.reduce((s, r) => s + Number(r.overall_rating), 0) / rated.length
        : 0;
      const disputeStatusCount = validReqs.filter((r) => r.status === 'disputed').length;

      const formattedVehicles = (Array.isArray(vehicles) ? vehicles : []).map((v) => ({
        id: v.id,
        make: v.make || 'Unknown',
        model: v.model || '',
        year: Number(v.year) || new Date().getFullYear(),
        registration: v.plate_number || 'N/A',
        plateNumber: v.plate_number || 'N/A',
        color: v.color || 'Unspecified',
        customerId,
        nickname: v.nickname,
        isDefault: v.is_default ?? false,
        fuelType: v.fuel_type,
        transmission: v.transmission,
        createdAt: v.created_at,
      }));

      const formattedRequests = validReqs.map((r) => ({
        id: r.id,
        customerId: r.customer_id,
        customerName: profile.name || 'Customer',
        providerId: r.provider_id,
        providerName: r.provider_name || undefined,
        vehicleId: r.vehicle_id || '',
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
          id: profile.id,
          name: profile.name || 'Unnamed Customer',
          email: profile.email,
          phone: profile.phone || 'N/A',
          status: profile.status || 'active',
          verificationStatus: profile.status === 'suspended' ? 'suspended' : 'verified',
          registeredAt: profile.created_at,
          lastActive: profile.last_active_at || profile.updated_at || profile.created_at,
          avatarUrl: profile.avatar_url,
          username: profile.username,
          statusReason: profile.status_reason,
          statusChangedAt: profile.status_changed_at,
          totalJobs,
          totalSpent,
          rating: Math.round(rating * 10) / 10,
          disputes: Math.max(disputesCount, disputeStatusCount),
          vehicles: formattedVehicles,
          serviceHistory: formattedRequests,
        },
      });
    }

    // ─────────────────────────────────────────────────────────────
    // 2. Customer List with Search & Filtering
    // ─────────────────────────────────────────────────────────────
    const { limit, offset } = pagination(url);
    const search = url.searchParams.get('search')?.trim();
    const status = url.searchParams.get('status')?.trim();

    const queryParts = [
      'select=*',
      'order=created_at.desc',
      'limit=' + limit,
      'offset=' + offset,
    ];

    if (search) {
      queryParts.push('or=(name.ilike.*' + encodeURIComponent(search) + '*,email.ilike.*' + encodeURIComponent(search) + '*,phone.ilike.*' + encodeURIComponent(search) + '*)');
    }

    if (status && status !== 'all') {
      queryParts.push('status=eq.' + encodeURIComponent(status));
    }

    const listUrl = supabaseUrl + '/rest/v1/customer_profiles?' + queryParts.join('&');
    const [listRes, totRes, actRes, pendRes, suspRes, flagRes] = await Promise.all([
      fetch(listUrl, { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/customer_profiles?select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/customer_profiles?status=eq.active&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/customer_profiles?status=eq.pending&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/customer_profiles?status=eq.suspended&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
      fetch(supabaseUrl + '/rest/v1/customer_profiles?status=eq.flagged&select=id', { headers: { ...restHeaders, 'Prefer': 'count=exact' } }),
    ]);

    const customerRows = await listRes.json();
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
      pending: parseCount(pendRes),
      suspended: parseCount(suspRes),
      flagged: parseCount(flagRes),
    };

    const validRows = Array.isArray(customerRows) ? customerRows : [];
    const customerIds = validRows.map((c) => c.id).filter(Boolean);

    let reqsByCust = new Map();
    let vehsByCust = new Map();

    if (customerIds.length > 0) {
      const idFilter = 'in.(' + customerIds.join(',') + ')';
      const [reqsRes, vehsRes] = await Promise.all([
        fetch(
          supabaseUrl + '/rest/v1/service_requests?customer_id=' + idFilter + '&select=customer_id,total_fee,overall_rating,status',
          { headers: restHeaders }
        ),
        fetch(
          supabaseUrl + '/rest/v1/vehicles?user_id=' + idFilter + '&select=id,user_id,make,model,year,plate_number,color',
          { headers: restHeaders }
        ),
      ]);

      const reqs = await reqsRes.json();
      const vehs = await vehsRes.json();

      if (Array.isArray(reqs)) {
        for (const r of reqs) {
          const list = reqsByCust.get(r.customer_id) || [];
          list.push(r);
          reqsByCust.set(r.customer_id, list);
        }
      }

      if (Array.isArray(vehs)) {
        for (const v of vehs) {
          const list = vehsByCust.get(v.user_id) || [];
          list.push(v);
          vehsByCust.set(v.user_id, list);
        }
      }
    }

    const customers = validRows.map((c) => {
      const cReqs = reqsByCust.get(c.id) || [];
      const cVehs = vehsByCust.get(c.id) || [];
      const totalSpent = cReqs.reduce((sum, r) => sum + (Number(r.total_fee) || 0), 0);
      const rated = cReqs.filter((r) => r.overall_rating != null);
      const rating = rated.length > 0
        ? rated.reduce((s, r) => s + Number(r.overall_rating), 0) / rated.length
        : 0;
      const disputes = cReqs.filter((r) => r.status === 'disputed').length;

      return {
        id: c.id,
        name: c.name || 'Unnamed Customer',
        email: c.email,
        phone: c.phone || 'N/A',
        status: c.status || 'active',
        verificationStatus: c.status === 'suspended' ? 'suspended' : 'verified',
        registeredAt: c.created_at,
        lastActive: c.last_active_at || c.updated_at || c.created_at,
        totalJobs: cReqs.length,
        totalSpent,
        rating: Math.round(rating * 10) / 10,
        disputes,
        vehicles: cVehs.map((v) => ({
          id: v.id,
          make: v.make || 'Unknown',
          model: v.model || '',
          year: Number(v.year) || new Date().getFullYear(),
          registration: v.plate_number || 'N/A',
          color: v.color || 'Unspecified',
          customerId: c.id,
        })),
      };
    });

    return json({
      data: customers,
      stats,
      total: totalCount || customers.length,
      limit,
      offset,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return json({ error: err.message, details: err.details }, err.status);
    }
    console.error('Unhandled error in customers edge function:', err);
    return json({ error: 'Internal server error' }, 500);
  }
});
`;

async function deploy() {
  console.log('🚀 Deploying production customers Edge Function to Supabase project:', project);
  const res = await fetch(`https://api.supabase.com/v1/projects/${project}/functions/customers`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      body: functionCode,
      verify_jwt: true,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error('❌ Failed to deploy customers function:', data);
    process.exit(1);
  }
  console.log('✅ Successfully deployed customers function version:', data.version, 'Status:', data.status);
}

deploy().catch((err) => {
  console.error('Deploy error:', err);
  process.exit(1);
});
