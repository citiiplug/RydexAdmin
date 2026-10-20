import { serve, json } from '../_shared/http.ts';
import { requireAdmin } from '../_shared/auth.ts';

// Returns the same shape as `DashboardKPI` in src/types/index.ts (amounts in major units).
serve(['GET'], async (req) => {
  const ctx = await requireAdmin(req); // any active admin
  const db = ctx.db;

  const startOfDay = new Date(); startOfDay.setUTCHours(0, 0, 0, 0);
  const startOfMonth = new Date(startOfDay); startOfMonth.setUTCDate(1);
  const today = startOfDay.toISOString();
  const month = startOfMonth.toISOString();

  const count = async (q: any) => (await q).count ?? 0;
  const head = { count: 'exact' as const, head: true };

  const sumPaid = async (since: string) => {
    const { data } = await db.from('payments').select('amount_minor')
      .gte('paid_at', since).not('status', 'in', '(refunded,failed,pending)');
    return (data ?? []).reduce((s, r) => s + Number(r.amount_minor), 0);
  };
  const sumPayouts = async () => {
    const { data } = await db.from('payouts').select('amount_minor').in('status', ['pending', 'approved', 'processing']);
    return (data ?? []).reduce((s, r) => s + Number(r.amount_minor), 0);
  };

  const [
    totalCustomers, pendingCustomers, totalProviders, pendingProviders, onlineProviders,
    activeRequests, activeJobs, completedToday, cancelledToday, pendingDisputes, pendingRefunds,
    revToday, revMonth, payouts,
  ] = await Promise.all([
    // customer_profiles excludes admin and provider accounts
    count(db.from('customer_profiles').select('id', head)),
    count(db.from('customer_profiles').select('id', head).eq('status', 'flagged')),
    count(db.from('providers').select('id', head)),
    count(db.from('providers').select('id', head).in('verification_status', ['pending', 'under_review'])),
    count(db.from('providers').select('id', head).eq('is_online', true)),
    count(db.from('service_requests').select('id', head).not('status', 'in', '(completed,cancelled,closed)')),
    count(db.from('service_requests').select('id', head).in('status', ['accepted', 'in_progress', 'en_route', 'arrived'])),
    count(db.from('service_requests').select('id', head).gte('completed_at', today)),
    count(db.from('service_requests').select('id', head).gte('cancelled_at', today)),
    count(db.from('disputes').select('id', head).in('status', ['open', 'under_review'])),
    count(db.from('refunds').select('id', head).eq('status', 'requested')),
    sumPaid(today), sumPaid(month), sumPayouts(),
  ]);

  return json({
    data: {
      totalCustomers, pendingCustomers, totalProviders, pendingProviders, onlineProviders,
      activeRequests, activeJobs, completedToday, cancelledToday,
      revenueToday: revToday / 100, revenueMonth: revMonth / 100,
      pendingDisputes, pendingRefunds, providerPayouts: payouts / 100,
    },
  });
});
