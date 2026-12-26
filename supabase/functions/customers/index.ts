// Rydex Admin: Customers Edge Function
// Supports:
//   GET /customers             -> paginated customer list with search & status filters + summary stats
//   GET /customers?id=<uuid>   -> single customer by ID with vehicles, service history & metrics

import { serve, json, uuid, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin } from '../_shared/auth.ts';

serve(['GET'], async (req) => {
  const ctx = await requireAdmin(req, []);
  const url = new URL(req.url);
  const idParam = url.searchParams.get('id');

  // ─────────────────────────────────────────────────────────────
  // 1. Single Customer by ID
  // ─────────────────────────────────────────────────────────────
  if (idParam) {
    const customerId = uuid(idParam, 'id');

    const { data: profile, error: pErr } = await ctx.db
      .from('customer_profiles')
      .select('*')
      .eq('id', customerId)
      .maybeSingle();

    if (pErr) throw new HttpError(400, pErr.message);
    if (!profile) throw new HttpError(404, 'Customer not found');

    const [
      { data: vehicles, error: vErr },
      { data: requests, error: rErr },
    ] = await Promise.all([
      ctx.db.from('vehicles').select('*').eq('user_id', customerId).order('created_at', { ascending: false }),
      ctx.db.from('service_requests').select('*').eq('customer_id', customerId).order('created_at', { ascending: false }),
    ]);

    if (vErr) throw new HttpError(400, vErr.message);
    if (rErr) throw new HttpError(400, rErr.message);

    const validReqs = requests || [];
    const reqIds = validReqs.map((r) => r.id).filter(Boolean);
    let disputesCount = 0;
    if (reqIds.length > 0) {
      const { count } = await ctx.db
        .from('disputes')
        .select('id', { count: 'exact', head: true })
        .in('request_id', reqIds);
      if (count != null) disputesCount = count;
    }

    const totalJobs = validReqs.length;
    const totalSpent = validReqs.reduce((sum, r) => sum + (Number(r.total_fee) || 0), 0);
    const rated = validReqs.filter((r) => r.overall_rating != null);
    const rating = rated.length > 0 ? rated.reduce((s, r) => s + Number(r.overall_rating), 0) / rated.length : 0;
    const disputeStatusCount = validReqs.filter((r) => r.status === 'disputed').length;

    const formattedVehicles = (vehicles || []).map((v) => ({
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

  let q = ctx.db
    .from('customer_profiles')
    .select('*', { count: 'exact' });

  if (search) {
    q = q.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
  }

  if (status && status !== 'all') {
    q = q.eq('status', status);
  }

  q = q.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
  const { data: customerRows, count, error: qErr } = await q;
  if (qErr) throw new HttpError(400, qErr.message);

  const [
    { count: totalCount },
    { count: activeCount },
    { count: pendingCount },
    { count: suspendedCount },
    { count: flaggedCount },
  ] = await Promise.all([
    ctx.db.from('customer_profiles').select('id', { count: 'exact', head: true }),
    ctx.db.from('customer_profiles').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    ctx.db.from('customer_profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    ctx.db.from('customer_profiles').select('id', { count: 'exact', head: true }).eq('status', 'suspended'),
    ctx.db.from('customer_profiles').select('id', { count: 'exact', head: true }).eq('status', 'flagged'),
  ]);

  const stats = {
    total: totalCount ?? 0,
    active: activeCount ?? 0,
    pending: pendingCount ?? 0,
    suspended: suspendedCount ?? 0,
    flagged: flaggedCount ?? 0,
  };

  const validRows = customerRows || [];
  const customerIds = validRows.map((c) => c.id).filter(Boolean);
  let reqsByCust = new Map<string, any[]>();
  let vehsByCust = new Map<string, any[]>();

  if (customerIds.length > 0) {
    const [{ data: reqs }, { data: vehs }] = await Promise.all([
      ctx.db.from('service_requests').select('customer_id, total_fee, overall_rating, status').in('customer_id', customerIds),
      ctx.db.from('vehicles').select('id, user_id, make, model, year, plate_number, color').in('user_id', customerIds),
    ]);

    for (const r of reqs || []) {
      const list = reqsByCust.get(r.customer_id) || [];
      list.push(r);
      reqsByCust.set(r.customer_id, list);
    }

    for (const v of vehs || []) {
      const list = vehsByCust.get(v.user_id) || [];
      list.push(v);
      vehsByCust.set(v.user_id, list);
    }
  }

  const customers = validRows.map((c) => {
    const cReqs = reqsByCust.get(c.id) || [];
    const cVehs = vehsByCust.get(c.id) || [];
    const totalSpent = cReqs.reduce((sum, r) => sum + (Number(r.total_fee) || 0), 0);
    const rated = cReqs.filter((r) => r.overall_rating != null);
    const rating = rated.length > 0 ? rated.reduce((s, r) => s + Number(r.overall_rating), 0) / rated.length : 0;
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
    total: count ?? customers.length,
    limit,
    offset,
  });
});
