// Deploy script for service-requests Edge Function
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

function normalizeStatus(s) {
  if (!s) return 'new';
  const clean = s.toLowerCase().replace(/-/g, '_');
  if (clean === 'service_completed' || clean === 'closed') return 'completed';
  if (clean === 'searching') return 'matching';
  return clean;
}

function normalizeServiceType(t) {
  if (!t) return 'quick_repair';
  const clean = t.toLowerCase().replace(/-/g, '_');
  if (clean === 'quick_repair' || clean === 'towing' || clean === 'emergency' || clean === 'not_sure') {
    return clean;
  }
  return 'quick_repair';
}

function derivePaymentStatus(reqStatus, hasDispute, paymentRow) {
  if (hasDispute || reqStatus === 'disputed') return 'disputed';
  if (paymentRow && paymentRow.status) {
    const ps = paymentRow.status.toLowerCase();
    if (['released', 'completed', 'settled'].includes(ps)) return 'released';
    if (['held', 'authorized', 'captured'].includes(ps)) return 'held';
    if (['refunded', 'partial_refund'].includes(ps)) return 'refunded';
    if (ps === 'disputed') return 'disputed';
    return 'pending';
  }
  if (reqStatus === 'completed') return 'released';
  if (reqStatus === 'cancelled') return 'refunded';
  if (['accepted', 'en_route', 'arrived', 'diagnosing', 'awaiting_approval', 'in_progress'].includes(reqStatus)) {
    return 'held';
  }
  return 'pending';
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
    // 1. Single Service Request by ID
    // ─────────────────────────────────────────────────────────────
    if (idParam) {
      const requestId = uuid(idParam, 'id');

      const srRes = await fetch(
        supabaseUrl + '/rest/v1/service_requests?id=eq.' + requestId + '&select=*',
        { headers: restHeaders }
      );
      const reqList = await srRes.json();
      if (!Array.isArray(reqList) || reqList.length === 0) {
        throw new HttpError(404, 'Service request not found');
      }
      const sr = reqList[0];

      // Fetch related user profile, provider, vehicle, events, disputes & payments in parallel
      const [userRes, provRes, vehRes, eventsRes, dispRes, payRes] = await Promise.all([
        sr.customer_id
          ? fetch(supabaseUrl + '/rest/v1/user_profiles?id=eq.' + sr.customer_id + '&select=id,name,email,phone,avatar_url', { headers: restHeaders })
          : Promise.resolve({ json: async () => [] }),
        sr.provider_id
          ? fetch(supabaseUrl + '/rest/v1/providers?id=eq.' + sr.provider_id + '&select=id,business_name,business_phone,specialty,rating,is_verified,is_active,current_lat,current_lng', { headers: restHeaders })
          : Promise.resolve({ json: async () => [] }),
        sr.vehicle_id
          ? fetch(supabaseUrl + '/rest/v1/vehicles?id=eq.' + sr.vehicle_id + '&select=*', { headers: restHeaders })
          : Promise.resolve({ json: async () => [] }),
        fetch(supabaseUrl + '/rest/v1/request_events?request_id=eq.' + requestId + '&order=created_at.asc&select=*', { headers: restHeaders }),
        fetch(supabaseUrl + '/rest/v1/disputes?request_id=eq.' + requestId + '&select=*', { headers: restHeaders }),
        fetch(supabaseUrl + '/rest/v1/payments?or=(job_id.eq.' + requestId + ',transaction_id.eq.' + requestId + ')&select=*', { headers: restHeaders }),
      ]);

      const [userList, provList, vehList, eventsList, dispList, payList] = await Promise.all([
        userRes.json().catch(() => []),
        provRes.json().catch(() => []),
        vehRes.json().catch(() => []),
        eventsRes.json().catch(() => []),
        dispRes.json().catch(() => []),
        payRes.json().catch(() => []),
      ]);

      const customerProfile = Array.isArray(userList) && userList[0] ? userList[0] : null;
      const providerProfile = Array.isArray(provList) && provList[0] ? provList[0] : null;
      let resolvedVehicle = Array.isArray(vehList) && vehList[0] ? vehList[0] : null;
      const disputeData = Array.isArray(dispList) && dispList[0] ? dispList[0] : null;
      const paymentData = Array.isArray(payList) && payList[0] ? payList[0] : null;

      // Fallback vehicle lookup if not linked on request directly
      if (!resolvedVehicle && sr.customer_id) {
        const fvRes = await fetch(
          supabaseUrl + '/rest/v1/vehicles?user_id=eq.' + sr.customer_id + '&order=is_default.desc&limit=1&select=*',
          { headers: restHeaders }
        );
        const fvList = await fvRes.json().catch(() => []);
        if (Array.isArray(fvList) && fvList[0]) resolvedVehicle = fvList[0];
      }

      const normStatus = normalizeStatus(sr.status);
      const normServiceType = normalizeServiceType(sr.service_type);

      let vehicleInfo = 'Unspecified Vehicle';
      if (resolvedVehicle) {
        const parts = [
          resolvedVehicle.year ? String(resolvedVehicle.year) : '',
          resolvedVehicle.make || '',
          resolvedVehicle.model || '',
        ].filter(Boolean).join(' ');
        const reg = resolvedVehicle.plate_number ? ' (' + resolvedVehicle.plate_number + ')' : '';
        vehicleInfo = (parts + reg).trim() || 'Vehicle';
      }

      const rawEvents = Array.isArray(eventsList) ? eventsList : [];
      const timeline = rawEvents.map((e) => ({
        id: e.id,
        eventType: e.event_type,
        status: normalizeStatus(e.status),
        actorId: e.actor_id,
        createdAt: e.created_at,
        description: e.event_type === 'created'
          ? 'Customer submitted service request'
          : e.event_type === 'admin_assigned'
          ? 'Admin assigned provider ' + (sr.provider_name || 'Provider')
          : e.event_type === 'admin_reassigned'
          ? 'Admin reassigned provider to ' + (sr.provider_name || 'Provider')
          : e.event_type === 'admin_cancelled'
          ? 'Request cancelled by admin: ' + (sr.cancel_reason || 'No reason provided')
          : (e.event_type ? e.event_type.replace(/_/g, ' ') : 'Event'),
      }));

      if (timeline.length === 0) {
        if (sr.created_at) {
          timeline.push({
            id: 'ev-created-' + sr.id,
            eventType: 'created',
            status: 'new',
            actorId: sr.customer_id,
            createdAt: sr.created_at,
            description: 'Customer submitted service request',
          });
        }
        if (sr.accepted_at) {
          timeline.push({
            id: 'ev-accepted-' + sr.id,
            eventType: 'accepted',
            status: 'accepted',
            actorId: sr.provider_id,
            createdAt: sr.accepted_at,
            description: (sr.provider_name || 'Provider') + ' accepted the service request',
          });
        }
        if (sr.completed_at) {
          timeline.push({
            id: 'ev-completed-' + sr.id,
            eventType: 'completed',
            status: 'completed',
            actorId: sr.provider_id,
            createdAt: sr.completed_at,
            description: 'Service completed. Work confirmed.',
          });
        }
        if (sr.cancelled_at) {
          timeline.push({
            id: 'ev-cancelled-' + sr.id,
            eventType: 'cancelled',
            status: 'cancelled',
            actorId: sr.assigned_by || null,
            createdAt: sr.cancelled_at,
            description: 'Service request cancelled: ' + (sr.cancel_reason || 'No reason provided'),
          });
        }
      }

      const totalFee = sr.total_fee != null ? Number(sr.total_fee) : undefined;
      const diagnosisFee = sr.diagnosis_fee != null ? Number(sr.diagnosis_fee) : undefined;
      const labourFee = sr.labour_fee != null ? Number(sr.labour_fee) : undefined;
      const partsFee = sr.parts_fee != null ? Number(sr.parts_fee) : undefined;
      const rydexFee = sr.rydex_fee != null ? Number(sr.rydex_fee) : (totalFee ? Math.round(totalFee * 0.1) : undefined);

      const problemDesc =
        sr.description ||
        (Array.isArray(sr.problem_categories) && sr.problem_categories.length > 0
          ? sr.problem_categories.join(', ')
          : 'Service request');

      return json({
        data: {
          id: sr.id,
          customerId: sr.customer_id,
          customerName: customerProfile?.name || 'Customer',
          customerEmail: customerProfile?.email || '',
          customerPhone: customerProfile?.phone || 'N/A',
          customerAvatar: customerProfile?.avatar_url || null,
          providerId: sr.provider_id || undefined,
          providerName: sr.provider_name || providerProfile?.business_name || undefined,
          providerPhone: providerProfile?.business_phone || 'N/A',
          providerRating: providerProfile?.rating != null ? Number(providerProfile.rating) : undefined,
          providerSpecialties: providerProfile?.specialty || [],
          vehicleId: sr.vehicle_id || resolvedVehicle?.id || '',
          vehicleInfo,
          vehicle: resolvedVehicle ? {
            id: resolvedVehicle.id,
            make: resolvedVehicle.make || '',
            model: resolvedVehicle.model || '',
            year: resolvedVehicle.year ? Number(resolvedVehicle.year) : undefined,
            plateNumber: resolvedVehicle.plate_number || 'N/A',
            color: resolvedVehicle.color || '',
          } : null,
          status: normStatus,
          rawStatus: sr.status,
          serviceType: normServiceType,
          rawServiceType: sr.service_type,
          problem: problemDesc,
          problemCategories: sr.problem_categories || [],
          location: sr.location || 'Lagos, Nigeria',
          landmark: sr.landmark || null,
          latitude: sr.latitude != null ? Number(sr.latitude) : undefined,
          longitude: sr.longitude != null ? Number(sr.longitude) : undefined,
          createdAt: sr.created_at,
          updatedAt: sr.updated_at || sr.created_at,
          acceptedAt: sr.accepted_at,
          completedAt: sr.completed_at,
          cancelledAt: sr.cancelled_at,
          cancelReason: sr.cancel_reason,
          amount: totalFee,
          diagnosisFee,
          labourFee,
          partsFee,
          rydexFee,
          paymentStatus: derivePaymentStatus(normStatus, !!disputeData, paymentData),
          rating: sr.overall_rating != null ? Number(sr.overall_rating) : undefined,
          satisfaction: sr.satisfaction,
          reviewText: sr.review_text,
          completionNotes: sr.completion_notes,
          timeline,
          dispute: disputeData ? {
            id: disputeData.id,
            status: disputeData.status,
            category: disputeData.category,
            description: disputeData.description,
            createdAt: disputeData.created_at,
          } : null,
          payment: paymentData ? {
            id: paymentData.id,
            transactionId: paymentData.transaction_id,
            amount: paymentData.gross_amount ?? paymentData.amount,
            status: paymentData.status,
            method: paymentData.payment_method,
            createdAt: paymentData.created_at,
          } : null,
        },
      });
    }

    // ─────────────────────────────────────────────────────────────
    // 2. Service Requests List with Search & Filtering
    // ─────────────────────────────────────────────────────────────
    const { limit, offset } = pagination(url);
    const search = url.searchParams.get('search')?.trim();
    const status = url.searchParams.get('status')?.trim();
    const serviceType = url.searchParams.get('service_type')?.trim() || url.searchParams.get('serviceType')?.trim();
    const providerIdParam = url.searchParams.get('provider_id')?.trim();
    const customerIdParam = url.searchParams.get('customer_id')?.trim();

    // Stats calculations
    const statsHeaders = { ...restHeaders, 'Prefer': 'count=exact' };
    const [
      totalRes,
      activeRes,
      matchingRes,
      enRouteRes,
      inProgressRes,
      completedRes,
      cancelledRes,
      disputedRes,
    ] = await Promise.all([
      fetch(supabaseUrl + '/rest/v1/service_requests?select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=not.in.(completed,service-completed,cancelled,closed)&select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=in.(matching,searching,provider_found,new)&select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=in.(en_route,arrived)&select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=in.(in_progress,diagnosing,awaiting_approval)&select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=in.(completed,service-completed,closed)&select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=eq.cancelled&select=id&limit=0', { headers: statsHeaders }),
      fetch(supabaseUrl + '/rest/v1/service_requests?status=eq.disputed&select=id&limit=0', { headers: statsHeaders }),
    ]);

    const getCount = (r) => {
      const cr = r.headers.get('content-range');
      if (cr) {
        const parts = cr.split('/');
        return parseInt(parts[1], 10) || 0;
      }
      return 0;
    };

    const stats = {
      total: getCount(totalRes),
      active: getCount(activeRes),
      matching: getCount(matchingRes),
      enRoute: getCount(enRouteRes),
      inProgress: getCount(inProgressRes),
      completed: getCount(completedRes),
      cancelled: getCount(cancelledRes),
      disputed: getCount(disputedRes),
    };

    // Build query filters for main data list
    const queryParts = [];

    if (providerIdParam) queryParts.push('provider_id=eq.' + encodeURIComponent(providerIdParam));
    if (customerIdParam) queryParts.push('customer_id=eq.' + encodeURIComponent(customerIdParam));

    if (search) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(search);
      if (isUuid) {
        queryParts.push('or=(id.eq.' + search + ',customer_id.eq.' + search + ',provider_id.eq.' + search + ')');
      } else {
        const matchedUsersRes = await fetch(
          supabaseUrl + '/rest/v1/user_profiles?or=(name.ilike.*' + encodeURIComponent(search) + '*,phone.ilike.*' + encodeURIComponent(search) + '*,email.ilike.*' + encodeURIComponent(search) + '*)&select=id&limit=20',
          { headers: restHeaders }
        );
        const matchedUsers = await matchedUsersRes.json().catch(() => []);
        const userIds = Array.isArray(matchedUsers) ? matchedUsers.map((u) => u.id) : [];

        if (userIds.length > 0) {
          queryParts.push('or=(description.ilike.*' + encodeURIComponent(search) + '*,location.ilike.*' + encodeURIComponent(search) + '*,provider_name.ilike.*' + encodeURIComponent(search) + '*,customer_id.in.(' + userIds.join(',') + '))');
        } else {
          queryParts.push('or=(description.ilike.*' + encodeURIComponent(search) + '*,location.ilike.*' + encodeURIComponent(search) + '*,provider_name.ilike.*' + encodeURIComponent(search) + '*)');
        }
      }
    }

    if (status && status !== 'all') {
      if (status === 'completed') {
        queryParts.push('status=in.(completed,service-completed,closed)');
      } else if (status === 'matching') {
        queryParts.push('status=in.(matching,searching,provider_found,new)');
      } else if (status === 'active') {
        queryParts.push('status=not.in.(completed,service-completed,cancelled,closed)');
      } else if (status === 'in_progress') {
        queryParts.push('status=in.(in_progress,diagnosing,awaiting_approval)');
      } else if (status === 'en_route') {
        queryParts.push('status=in.(en_route,arrived)');
      } else {
        queryParts.push('status=eq.' + encodeURIComponent(status));
      }
    }

    if (serviceType && serviceType !== 'all') {
      if (serviceType === 'quick_repair') {
        queryParts.push('service_type=in.(quick_repair,quick-repair)');
      } else if (serviceType === 'towing') {
        queryParts.push('service_type=in.(towing,tow)');
      } else if (serviceType === 'not_sure') {
        queryParts.push('service_type=in.(not_sure,not-sure)');
      } else {
        queryParts.push('service_type=eq.' + encodeURIComponent(serviceType));
      }
    }

    queryParts.push('order=created_at.desc');
    queryParts.push('limit=' + limit);
    queryParts.push('offset=' + offset);

    const queryString = queryParts.join('&');
    const listRes = await fetch(
      supabaseUrl + '/rest/v1/service_requests?' + queryString,
      { headers: statsHeaders }
    );

    const validRows = await listRes.json();
    if (!Array.isArray(validRows)) {
      throw new HttpError(400, 'Failed to fetch service requests: ' + JSON.stringify(validRows));
    }

    const filteredTotal = getCount(listRes) || validRows.length;

    // Collect IDs for related data
    const customerIds = Array.from(new Set(validRows.map((r) => r.customer_id).filter(Boolean)));
    const providerIds = Array.from(new Set(validRows.map((r) => r.provider_id).filter(Boolean)));
    const vehicleIds = Array.from(new Set(validRows.map((r) => r.vehicle_id).filter(Boolean)));
    const requestIds = validRows.map((r) => r.id).filter(Boolean);

    const [usersBatchRes, provsBatchRes, vehsBatchRes, dispBatchRes] = await Promise.all([
      customerIds.length > 0
        ? fetch(supabaseUrl + '/rest/v1/user_profiles?id=in.(' + customerIds.join(',') + ')&select=id,name,email,phone', { headers: restHeaders })
        : Promise.resolve({ json: async () => [] }),
      providerIds.length > 0
        ? fetch(supabaseUrl + '/rest/v1/providers?id=in.(' + providerIds.join(',') + ')&select=id,business_name,business_phone', { headers: restHeaders })
        : Promise.resolve({ json: async () => [] }),
      vehicleIds.length > 0
        ? fetch(supabaseUrl + '/rest/v1/vehicles?id=in.(' + vehicleIds.join(',') + ')&select=id,make,model,year,plate_number', { headers: restHeaders })
        : Promise.resolve({ json: async () => [] }),
      requestIds.length > 0
        ? fetch(supabaseUrl + '/rest/v1/disputes?request_id=in.(' + requestIds.join(',') + ')&select=request_id', { headers: restHeaders })
        : Promise.resolve({ json: async () => [] }),
    ]);

    const [usersList, provsList, vehsList, dispList] = await Promise.all([
      usersBatchRes.json().catch(() => []),
      provsBatchRes.json().catch(() => []),
      vehsBatchRes.json().catch(() => []),
      dispBatchRes.json().catch(() => []),
    ]);

    const customerMap = new Map();
    for (const u of usersList || []) customerMap.set(u.id, u);

    const providerMap = new Map();
    for (const p of provsList || []) providerMap.set(p.id, p);

    const vehicleMap = new Map();
    for (const v of vehsList || []) vehicleMap.set(v.id, v);

    const disputeSet = new Set((dispList || []).map((d) => d.request_id));

    const formattedRequests = validRows.map((r) => {
      const cust = customerMap.get(r.customer_id);
      const prov = providerMap.get(r.provider_id);
      const veh = vehicleMap.get(r.vehicle_id);

      const normStatus = normalizeStatus(r.status);
      const normServiceType = normalizeServiceType(r.service_type);

      let vehicleInfo = 'Unspecified';
      if (veh) {
        const parts = [veh.year ? String(veh.year) : '', veh.make || '', veh.model || ''].filter(Boolean).join(' ');
        const plate = veh.plate_number ? ' (' + veh.plate_number + ')' : '';
        vehicleInfo = (parts + plate).trim() || 'Vehicle';
      }

      const problemDesc =
        r.description ||
        (Array.isArray(r.problem_categories) && r.problem_categories.length > 0
          ? r.problem_categories.join(', ')
          : 'Service request');

      return {
        id: r.id,
        customerId: r.customer_id,
        customerName: cust?.name || 'Customer',
        customerPhone: cust?.phone || 'N/A',
        customerEmail: cust?.email || '',
        providerId: r.provider_id || undefined,
        providerName: r.provider_name || prov?.business_name || undefined,
        providerPhone: prov?.business_phone || undefined,
        vehicleId: r.vehicle_id || veh?.id || '',
        vehicleInfo,
        status: normStatus,
        rawStatus: r.status,
        serviceType: normServiceType,
        rawServiceType: r.service_type,
        problem: problemDesc,
        location: r.location || 'Lagos',
        createdAt: r.created_at,
        updatedAt: r.updated_at || r.created_at,
        acceptedAt: r.accepted_at,
        completedAt: r.completed_at,
        amount: r.total_fee != null ? Number(r.total_fee) : undefined,
        paymentStatus: derivePaymentStatus(normStatus, disputeSet.has(r.id)),
        rating: r.overall_rating != null ? Number(r.overall_rating) : undefined,
      };
    });

    return json({
      data: formattedRequests,
      stats,
      total: filteredTotal,
      limit,
      offset,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return json({ error: err.message, details: err.details }, err.status);
    }
    console.error('Unhandled error in service-requests edge function:', err);
    return json({ error: 'Internal server error' }, 500);
  }
});
`;

async function deploy() {
  console.log('🚀 Deploying service-requests Edge Function to Supabase project:', project);

  const checkRes = await fetch(`https://api.supabase.com/v1/projects/${project}/functions/service-requests`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });

  const method = checkRes.status === 404 ? 'POST' : 'PATCH';
  const url = method === 'POST'
    ? `https://api.supabase.com/v1/projects/${project}/functions`
    : `https://api.supabase.com/v1/projects/${project}/functions/service-requests`;

  const payload = method === 'POST'
    ? { slug: 'service-requests', name: 'service-requests', body: functionCode, verify_jwt: true }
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
    console.error('❌ Failed to deploy service-requests function:', data);
    process.exit(1);
  }
  console.log('✅ Successfully deployed service-requests function version:', data.version, 'Status:', data.status);
}

deploy().catch((err) => {
  console.error('Deploy error:', err);
  process.exit(1);
});
