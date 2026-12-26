import { serve, json, HttpError } from '../_shared/http.ts';
import { requireAdmin } from '../_shared/auth.ts';

/**
 * GET /dashboard-stats
 *   ?months=7   revenue series length (1–24)
 *   ?weeks=6    satisfaction series length (1–52)
 *   ?days=30    service-type window (1–365)
 *   ?live=5     number of live requests returned (0–50)
 *   ?tz=Africa/Lagos  timezone for day/week/month boundaries
 *
 * All heavy aggregation runs in Postgres (see migration 20261020000000_admin_dashboard_kpis.sql).
 * `data.kpi` keeps the legacy `DashboardKPI` shape (major units) so existing callers don't break.
 */

const clampInt = (v: string | null, def: number, min: number, max: number) => {
  const n = parseInt(v ?? '', 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : def;
};

/** % change, null when there is no baseline (avoids fake "+100%"). */
const pct = (cur: number, prev: number) => (prev > 0 ? Math.round(((cur - prev) / prev) * 1000) / 10 : null);
const major = (minor: number | string | null) => Number(minor ?? 0) / 100;

const ACTIVE_STATUSES = ['new', 'matching', 'provider_found', 'accepted', 'en_route', 'arrived',
  'diagnosing', 'awaiting_approval', 'in_progress'];

serve(['GET'], async (req) => {
  const ctx = await requireAdmin(req); // any active admin
  const db = ctx.db;
  const url = new URL(req.url);

  const months = clampInt(url.searchParams.get('months'), 7, 1, 24);
  const weeks = clampInt(url.searchParams.get('weeks'), 6, 1, 52);
  const days = clampInt(url.searchParams.get('days'), 30, 1, 365);
  const live = clampInt(url.searchParams.get('live'), 5, 0, 50);
  const tz = url.searchParams.get('tz') || 'Africa/Lagos';
  if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+\-]+)*$/.test(tz)) throw new HttpError(400, 'tz must be an IANA timezone');

  const rpc = async <T>(fn: string, args: Record<string, unknown> = {}): Promise<T> => {
    const { data, error } = await db.rpc(fn, args);
    if (error) throw new HttpError(500, `${fn} failed: ${error.message}`);
    return data as T;
  };

  const [k, revenue, serviceTypes, satisfaction, availability, liveRows] = await Promise.all([
    rpc<Record<string, any>>('admin_dashboard_kpis', { p_tz: tz }),
    rpc<any[]>('admin_revenue_series', { p_months: months, p_tz: tz }),
    rpc<any[]>('admin_service_type_breakdown', { p_days: days }),
    rpc<any[]>('admin_satisfaction_weekly', { p_weeks: weeks, p_tz: tz }),
    rpc<Record<string, number>>('admin_provider_availability'),
    live
      ? db.from('service_requests')
          .select('id, customer_id, service_type, problem_categories, description, location, provider_id, provider_name, status, created_at')
          .in('status', ACTIVE_STATUSES)
          .order('created_at', { ascending: false })
          .limit(live)
          .then(({ data, error }) => { if (error) throw new HttpError(500, error.message); return data ?? []; })
      : Promise.resolve([] as any[]),
  ]);

  // Resolve customer names for the live table in one query.
  const ids = [...new Set(liveRows.map((r) => r.customer_id).filter(Boolean))];
  const names = new Map<string, string>();
  if (ids.length) {
    const { data } = await db.from('user_profiles').select('id, name, email').in('id', ids);
    (data ?? []).forEach((u) => names.set(u.id, u.name || u.email || 'Unknown'));
  }

  const kpi = {
    totalCustomers: k.totalCustomers,
    pendingCustomers: k.pendingCustomers,
    totalProviders: k.totalProviders,
    pendingProviders: k.pendingProviders,
    onlineProviders: k.onlineProviders,
    activeRequests: k.activeRequests,
    activeJobs: k.activeJobs,
    completedToday: k.completedToday,
    cancelledToday: k.cancelledToday,
    revenueToday: major(k.gmvToday),
    revenueMonth: major(k.gmvMonth),
    pendingDisputes: k.pendingDisputes,
    pendingRefunds: k.pendingRefunds,
    providerPayouts: major(k.pendingPayouts),
  };

  return json({
    data: {
      kpi,
      extra: {
        suspendedCustomers: k.suspendedCustomers,
        unassignedRequests: k.unassignedRequests,
        avgAcceptMinutesToday: k.avgAcceptMinutesToday === null ? null : Number(k.avgAcceptMinutesToday),
        platformFeeToday: major(k.platformFeeToday),
        platformFeeMonth: major(k.platformFeeMonth),
        pendingRefundsAmount: major(k.pendingRefundsAmount),
        openTickets: k.openTickets,
      },
      // Raw deltas + % (null when no baseline). Today vs same time yesterday; month-to-date vs same span last month.
      changes: {
        newCustomersMonth: { value: k.newCustomersMonth, pct: pct(k.newCustomersMonth, k.newCustomersPrevMonth) },
        newProvidersMonth: { value: k.newProvidersMonth, pct: pct(k.newProvidersMonth, k.newProvidersPrevMonth) },
        completedToday: { value: k.completedToday - k.completedYesterday, pct: pct(k.completedToday, k.completedYesterday) },
        cancelledToday: { value: k.cancelledToday - k.cancelledYesterday, pct: pct(k.cancelledToday, k.cancelledYesterday) },
        revenueToday: { value: major(k.gmvToday - k.gmvYesterday), pct: pct(k.gmvToday, k.gmvYesterday) },
        revenueMonth: { value: major(k.gmvMonth - k.gmvPrevMonth), pct: pct(k.gmvMonth, k.gmvPrevMonth) },
      },
      charts: {
        revenue: revenue.map((r) => ({
          month: r.label, monthStart: r.month_start,
          revenue: major(r.gmv_minor), platformFee: major(r.platform_fee_minor), jobs: Number(r.jobs),
        })),
        serviceTypes: serviceTypes.map((r) => ({
          type: r.service_type, requests: Number(r.requests), percent: Number(r.percent ?? 0),
        })),
        satisfaction: satisfaction.map((r) => ({
          week: r.label, weekStart: r.week_start,
          rated: Number(r.rated), avgRating: r.avg_rating === null ? null : Number(r.avg_rating),
          satisfied: r.satisfied_pct === null ? null : Number(r.satisfied_pct),
          completed: Number(r.completed), disputes: Number(r.disputes),
          disputed: r.disputed_pct === null ? null : Number(r.disputed_pct),
        })),
      },
      providerAvailability: availability,
      liveRequests: liveRows.map((r) => ({
        id: r.id,
        customerName: names.get(r.customer_id) ?? 'Unknown',
        serviceType: r.service_type,
        problem: r.description || (r.problem_categories ?? []).join(', '),
        location: r.location,
        providerName: r.provider_name,
        status: r.status,
        createdAt: r.created_at,
      })),
      generatedAt: k.generatedAt,
      timezone: tz,
    },
  });
});
