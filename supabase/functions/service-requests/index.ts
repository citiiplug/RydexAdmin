// Rydex Admin: Service Requests Edge Function
// Supports:
//   GET /service-requests             -> paginated service requests list with search, status & service_type filters + summary stats
//   GET /service-requests?id=<uuid>   -> single service request by ID with complete customer, provider, vehicle, timeline & dispute details

import { serve, json, uuid, pagination, HttpError } from '../_shared/http.ts';
import { requireAdmin } from '../_shared/auth.ts';

function normalizeStatus(s?: string | null): string {
  if (!s) return 'new';
  const clean = s.toLowerCase().replace(/-/g, '_');
  if (clean === 'service_completed' || clean === 'closed') return 'completed';
  if (clean === 'searching') return 'matching';
  return clean;
}

function normalizeServiceType(t?: string | null): string {
  if (!t) return 'quick_repair';
  const clean = t.toLowerCase().replace(/-/g, '_');
  if (clean === 'quick_repair' || clean === 'towing' || clean === 'emergency' || clean === 'not_sure') {
    return clean;
  }
  return 'quick_repair';
}

function derivePaymentStatus(
  reqStatus: string,
  hasDispute: boolean,
  paymentRow?: any
): 'pending' | 'held' | 'released' | 'refunded' | 'disputed' {
  if (hasDispute || reqStatus === 'disputed') return 'disputed';
  if (paymentRow?.status) {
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

serve(['GET'], async (req) => {
  const ctx = await requireAdmin(req, []);
  const url = new URL(req.url);
  const idParam = url.searchParams.get('id');

  // ─────────────────────────────────────────────────────────────
  // 1. Single Service Request by ID
  // ─────────────────────────────────────────────────────────────
  if (idParam) {
    const requestId = uuid(idParam, 'id');

    const { data: sr, error: srErr } = await ctx.db
      .from('service_requests')
      .select('*')
      .eq('id', requestId)
      .maybeSingle();

    if (srErr) throw new HttpError(400, srErr.message);
    if (!sr) throw new HttpError(404, 'Service request not found');

    const [
      { data: customerProfile },
      { data: providerProfile },
      { data: vehicleData },
      { data: eventsData },
      { data: disputeData },
      { data: paymentData },
    ] = await Promise.all([
      sr.customer_id
        ? ctx.db.from('user_profiles').select('id, name, email, phone, avatar_url').eq('id', sr.customer_id).maybeSingle()
        : Promise.resolve({ data: null }),
      sr.provider_id
        ? ctx.db.from('providers').select('id, business_name, business_phone, specialty, rating, is_verified, is_active, current_lat, current_lng').eq('id', sr.provider_id).maybeSingle()
        : Promise.resolve({ data: null }),
      sr.vehicle_id
        ? ctx.db.from('vehicles').select('*').eq('id', sr.vehicle_id).maybeSingle()
        : Promise.resolve({ data: null }),
      ctx.db.from('request_events').select('*').eq('request_id', requestId).order('created_at', { ascending: true }),
      ctx.db.from('disputes').select('*').eq('request_id', requestId).maybeSingle(),
      ctx.db.from('payments').select('*').or(`job_id.eq.${requestId},transaction_id.eq.${requestId}`).maybeSingle(),
    ]);

    // Fallback vehicle: check if customer has a vehicle registered if not linked on request
    let resolvedVehicle = vehicleData;
    if (!resolvedVehicle && sr.customer_id) {
      const { data: fallbackVeh } = await ctx.db
        .from('vehicles')
        .select('*')
        .eq('user_id', sr.customer_id)
        .order('is_default', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (fallbackVeh) resolvedVehicle = fallbackVeh;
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
      const reg = resolvedVehicle.plate_number ? ` (${resolvedVehicle.plate_number})` : '';
      vehicleInfo = (parts + reg).trim() || 'Vehicle';
    }

    // Build timeline: merge database events with milestone timestamps
    const rawEvents = eventsData || [];
    const timeline = rawEvents.map((e: any) => ({
      id: e.id,
      eventType: e.event_type,
      status: normalizeStatus(e.status),
      actorId: e.actor_id,
      createdAt: e.created_at,
      description: e.event_type === 'created'
        ? 'Customer submitted service request'
        : e.event_type === 'admin_assigned'
        ? `Admin assigned provider ${sr.provider_name || 'Provider'}`
        : e.event_type === 'admin_reassigned'
        ? `Admin reassigned provider to ${sr.provider_name || 'Provider'}`
        : e.event_type === 'admin_cancelled'
        ? `Request cancelled by admin: ${sr.cancel_reason || 'No reason provided'}`
        : `${e.event_type.replace(/_/g, ' ')}`,
    }));

    if (timeline.length === 0) {
      if (sr.created_at) {
        timeline.push({
          id: `ev-created-${sr.id}`,
          eventType: 'created',
          status: 'new',
          actorId: sr.customer_id,
          createdAt: sr.created_at,
          description: 'Customer submitted service request',
        });
      }
      if (sr.accepted_at) {
        timeline.push({
          id: `ev-accepted-${sr.id}`,
          eventType: 'accepted',
          status: 'accepted',
          actorId: sr.provider_id,
          createdAt: sr.accepted_at,
          description: `${sr.provider_name || 'Provider'} accepted the service request`,
        });
      }
      if (sr.completed_at) {
        timeline.push({
          id: `ev-completed-${sr.id}`,
          eventType: 'completed',
          status: 'completed',
          actorId: sr.provider_id,
          createdAt: sr.completed_at,
          description: 'Service completed. Work confirmed.',
        });
      }
      if (sr.cancelled_at) {
        timeline.push({
          id: `ev-cancelled-${sr.id}`,
          eventType: 'cancelled',
          status: 'cancelled',
          actorId: sr.assigned_by || null,
          createdAt: sr.cancelled_at,
          description: `Service request cancelled: ${sr.cancel_reason || 'No reason provided'}`,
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
  // 2. Paginated Service Requests List
  // ─────────────────────────────────────────────────────────────
  const { limit, offset } = pagination(url);
  const search = url.searchParams.get('search')?.trim();
  const status = url.searchParams.get('status')?.trim();
  const serviceType = url.searchParams.get('service_type')?.trim() || url.searchParams.get('serviceType')?.trim();
  const providerIdParam = url.searchParams.get('provider_id')?.trim();
  const customerIdParam = url.searchParams.get('customer_id')?.trim();

  let q = ctx.db
    .from('service_requests')
    .select('*', { count: 'exact' });

  // Optional filter by provider or customer
  if (providerIdParam) {
    q = q.eq('provider_id', providerIdParam);
  }
  if (customerIdParam) {
    q = q.eq('customer_id', customerIdParam);
  }

  // Search filter
  if (search) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(search);
    if (isUuid) {
      q = q.or(`id.eq.${search},customer_id.eq.${search},provider_id.eq.${search}`);
    } else {
      // Find matching user IDs
      const { data: matchedUsers } = await ctx.db
        .from('user_profiles')
        .select('id')
        .or(`name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`)
        .limit(20);

      const userIds = (matchedUsers || []).map((u) => u.id);
      if (userIds.length > 0) {
        q = q.or(`description.ilike.%${search}%,location.ilike.%${search}%,provider_name.ilike.%${search}%,customer_id.in.(${userIds.join(',')})`);
      } else {
        q = q.or(`description.ilike.%${search}%,location.ilike.%${search}%,provider_name.ilike.%${search}%`);
      }
    }
  }

  // Status filter
  if (status && status !== 'all') {
    if (status === 'completed') {
      q = q.in('status', ['completed', 'service-completed', 'closed']);
    } else if (status === 'matching') {
      q = q.in('status', ['matching', 'searching', 'provider_found', 'new']);
    } else if (status === 'active') {
      q = q.not('status', 'in', '("completed","service-completed","cancelled","closed")');
    } else if (status === 'in_progress') {
      q = q.in('status', ['in_progress', 'diagnosing', 'awaiting_approval']);
    } else if (status === 'en_route') {
      q = q.in('status', ['en_route', 'arrived']);
    } else {
      q = q.eq('status', status);
    }
  }

  // Service type filter
  if (serviceType && serviceType !== 'all') {
    if (serviceType === 'quick_repair') {
      q = q.in('service_type', ['quick_repair', 'quick-repair']);
    } else if (serviceType === 'towing') {
      q = q.in('service_type', ['towing', 'tow']);
    } else if (serviceType === 'not_sure') {
      q = q.in('service_type', ['not_sure', 'not-sure']);
    } else {
      q = q.eq('service_type', serviceType);
    }
  }

  q = q.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
  const { data: requestRows, count, error: qErr } = await q;
  if (qErr) throw new HttpError(400, qErr.message);

  // Compute headline stats across all service requests
  const [
    { count: totalCount },
    { count: activeCount },
    { count: matchingCount },
    { count: enRouteCount },
    { count: inProgressCount },
    { count: completedCount },
    { count: cancelledCount },
    { count: disputedCount },
  ] = await Promise.all([
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).not('status', 'in', '("completed","service-completed","cancelled","closed")'),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).in('status', ['matching', 'searching', 'provider_found', 'new']),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).in('status', ['en_route', 'arrived']),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).in('status', ['in_progress', 'diagnosing', 'awaiting_approval']),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).in('status', ['completed', 'service-completed', 'closed']),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).eq('status', 'cancelled'),
    ctx.db.from('service_requests').select('id', { count: 'exact', head: true }).eq('status', 'disputed'),
  ]);

  const stats = {
    total: totalCount ?? 0,
    active: activeCount ?? 0,
    matching: matchingCount ?? 0,
    enRoute: enRouteCount ?? 0,
    inProgress: inProgressCount ?? 0,
    completed: completedCount ?? 0,
    cancelled: cancelledCount ?? 0,
    disputed: disputedCount ?? 0,
  };

  const validRows = requestRows || [];
  const customerIds = Array.from(new Set(validRows.map((r) => r.customer_id).filter(Boolean)));
  const providerIds = Array.from(new Set(validRows.map((r) => r.provider_id).filter(Boolean)));
  const vehicleIds = Array.from(new Set(validRows.map((r) => r.vehicle_id).filter(Boolean)));
  const requestIds = validRows.map((r) => r.id).filter(Boolean);

  const customerMap = new Map<string, any>();
  const providerMap = new Map<string, any>();
  const vehicleMap = new Map<string, any>();
  const disputeSet = new Set<string>();

  const parallelLookups: Promise<void>[] = [];

  if (customerIds.length > 0) {
    parallelLookups.push(
      ctx.db.from('user_profiles').select('id, name, email, phone').in('id', customerIds).then(({ data }) => {
        for (const u of data || []) customerMap.set(u.id, u);
      })
    );
  }

  if (providerIds.length > 0) {
    parallelLookups.push(
      ctx.db.from('providers').select('id, business_name, business_phone').in('id', providerIds).then(({ data }) => {
        for (const p of data || []) providerMap.set(p.id, p);
      })
    );
  }

  if (vehicleIds.length > 0) {
    parallelLookups.push(
      ctx.db.from('vehicles').select('id, make, model, year, plate_number').in('id', vehicleIds).then(({ data }) => {
        for (const v of data || []) vehicleMap.set(v.id, v);
      })
    );
  }

  if (requestIds.length > 0) {
    parallelLookups.push(
      ctx.db.from('disputes').select('request_id').in('request_id', requestIds).then(({ data }) => {
        for (const d of data || []) disputeSet.add(d.request_id);
      })
    );
  }

  await Promise.all(parallelLookups);

  const formattedRequests = validRows.map((r) => {
    const cust = customerMap.get(r.customer_id);
    const prov = providerMap.get(r.provider_id);
    const veh = vehicleMap.get(r.vehicle_id);

    const normStatus = normalizeStatus(r.status);
    const normServiceType = normalizeServiceType(r.service_type);

    let vehicleInfo = 'Unspecified';
    if (veh) {
      const parts = [veh.year ? String(veh.year) : '', veh.make || '', veh.model || ''].filter(Boolean).join(' ');
      const plate = veh.plate_number ? ` (${veh.plate_number})` : '';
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
    total: count ?? formattedRequests.length,
    limit,
    offset,
  });
});
