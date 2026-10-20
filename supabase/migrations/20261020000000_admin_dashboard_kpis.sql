-- RYDEX Admin: dashboard KPI aggregation functions.
-- All aggregation happens in Postgres (no row shipping to edge functions).
-- Every function is SECURITY DEFINER and refuses non-admin callers, so they are safe
-- to call either from the dashboard-stats edge function (service role) or directly via RPC.
-- Money is returned in MINOR units (kobo); callers convert. Day/month boundaries use p_tz.
-- Safe to re-run.

-- Allow service-role (edge functions) as well as active admins.
create or replace function public._dashboard_guard()
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') = 'service_role' or public.is_admin() then return; end if;
  raise exception 'forbidden: admin only' using errcode = '42501';
end $$;

-- ─────────────────────────────────────────────────────────────
-- 1. Headline KPIs + comparison figures for the "change" badges
-- ─────────────────────────────────────────────────────────────
create or replace function public.admin_dashboard_kpis(p_tz text default 'Africa/Lagos')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  local_now   timestamp   := now() at time zone p_tz;
  d0          timestamptz := date_trunc('day',   local_now) at time zone p_tz;           -- today 00:00
  d_prev      timestamptz := d0 - interval '1 day';                                     -- yesterday 00:00
  m0          timestamptz := date_trunc('month', local_now) at time zone p_tz;           -- 1st of month
  m_prev      timestamptz := (date_trunc('month', local_now) - interval '1 month') at time zone p_tz;
  -- same elapsed time into last month, for a fair month-to-date comparison
  m_prev_cut  timestamptz := least(m_prev + (now() - m0), m0);
  y_cut       timestamptz := now() - interval '1 day';                                  -- same time yesterday
  unpaid      text[]      := array['pending','failed','refunded'];  -- everything else counts as collected
  r jsonb;
begin
  perform public._dashboard_guard();

  with
  pay as (
    select amount_minor, platform_fee_minor, paid_at from payments
    where paid_at >= m_prev and status <> all (unpaid)
  )
  select jsonb_build_object(
    -- users
    'totalCustomers',        (select count(*) from customer_profiles),
    'newCustomersMonth',     (select count(*) from customer_profiles where created_at >= m0),
    'newCustomersPrevMonth', (select count(*) from customer_profiles where created_at >= m_prev and created_at < m_prev_cut),
    'pendingCustomers',      (select count(*) from customer_profiles where status = 'flagged'),
    'suspendedCustomers',    (select count(*) from customer_profiles where status = 'suspended'),
    -- providers
    'totalProviders',        (select count(*) from providers),
    'newProvidersMonth',     (select count(*) from providers where created_at >= m0),
    'newProvidersPrevMonth', (select count(*) from providers where created_at >= m_prev and created_at < m_prev_cut),
    'pendingProviders',      (select count(*) from providers where verification_status in ('pending','under_review')),
    'onlineProviders',       (select count(*) from providers where is_online and coalesce(is_active, true)),
    -- requests
    'activeRequests',        (select count(*) from service_requests where status not in ('completed','cancelled','closed')),
    'activeJobs',            (select count(*) from service_requests where status in ('accepted','en_route','arrived','in_progress')),
    'unassignedRequests',    (select count(*) from service_requests where provider_id is null and status not in ('completed','cancelled','closed')),
    'completedToday',        (select count(*) from service_requests where completed_at >= d0),
    'completedYesterday',    (select count(*) from service_requests where completed_at >= d_prev and completed_at < y_cut),
    'cancelledToday',        (select count(*) from service_requests where cancelled_at >= d0),
    'cancelledYesterday',    (select count(*) from service_requests where cancelled_at >= d_prev and cancelled_at < y_cut),
    'avgAcceptMinutesToday', (select round(avg(extract(epoch from accepted_at - created_at) / 60)::numeric, 1)
                                from service_requests where accepted_at >= d0),
    -- money (minor units)
    'gmvToday',              (select coalesce(sum(amount_minor), 0)       from pay where paid_at >= d0),
    'gmvYesterday',          (select coalesce(sum(amount_minor), 0)       from pay where paid_at >= d_prev and paid_at < y_cut),
    'gmvMonth',              (select coalesce(sum(amount_minor), 0)       from pay where paid_at >= m0),
    'gmvPrevMonth',          (select coalesce(sum(amount_minor), 0)       from pay where paid_at >= m_prev and paid_at < m_prev_cut),
    'platformFeeToday',      (select coalesce(sum(platform_fee_minor), 0) from pay where paid_at >= d0),
    'platformFeeMonth',      (select coalesce(sum(platform_fee_minor), 0) from pay where paid_at >= m0),
    'pendingPayouts',        (select coalesce(sum(amount_minor), 0) from payouts where status in ('pending','approved','processing')),
    -- queues
    'pendingDisputes',       (select count(*) from disputes where status in ('open','under_review')),
    'pendingRefunds',        (select count(*) from refunds  where status = 'requested'),
    'pendingRefundsAmount',  (select coalesce(sum(amount_minor), 0) from refunds where status = 'requested'),
    'openTickets',           (select count(*) from support_tickets where status in ('open','pending')),
    'generatedAt',           now()
  ) into r;
  return r;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 2. Monthly revenue & jobs series (Revenue & Jobs chart)
-- ─────────────────────────────────────────────────────────────
create or replace function public.admin_revenue_series(p_months int default 7, p_tz text default 'Africa/Lagos')
returns table (month_start date, label text, gmv_minor bigint, platform_fee_minor bigint, jobs bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._dashboard_guard();
  p_months := least(greatest(coalesce(p_months, 7), 1), 24);
  return query
  with months as (
    select generate_series(
      date_trunc('month', now() at time zone p_tz) - make_interval(months => p_months - 1),
      date_trunc('month', now() at time zone p_tz), interval '1 month')::date as m
  ),
  pay as (
    select date_trunc('month', p.paid_at at time zone p_tz)::date m,
           sum(p.amount_minor) gmv, sum(p.platform_fee_minor) fee
    from payments p
    where p.paid_at >= (select min(m) from months)::timestamp at time zone p_tz
      and p.status <> all (array['pending','failed','refunded'])
    group by 1
  ),
  jobs as (
    select date_trunc('month', completed_at at time zone p_tz)::date m, count(*) n
    from service_requests
    where completed_at >= (select min(m) from months)::timestamp at time zone p_tz
    group by 1
  )
  select months.m, to_char(months.m, 'Mon'),
         coalesce(pay.gmv, 0)::bigint, coalesce(pay.fee, 0)::bigint, coalesce(jobs.n, 0)::bigint
  from months left join pay using (m) left join jobs using (m)
  order by months.m;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 3. Service-type mix (Service Types pie)
-- ─────────────────────────────────────────────────────────────
create or replace function public.admin_service_type_breakdown(p_days int default 30)
returns table (service_type text, requests bigint, percent numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._dashboard_guard();
  return query
  select coalesce(s.service_type, 'unknown'), count(*)::bigint,
         round(100.0 * count(*) / nullif(sum(count(*)) over (), 0), 1)
  from service_requests s
  where s.created_at >= now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 365))
  group by 1
  order by 2 desc;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 4. Weekly satisfaction (Customer Satisfaction chart)
--    satisfied_pct = rated jobs with overall_rating >= 4 / rated jobs
--    disputed_pct  = disputes opened that week / jobs completed that week
-- ─────────────────────────────────────────────────────────────
create or replace function public.admin_satisfaction_weekly(p_weeks int default 6, p_tz text default 'Africa/Lagos')
returns table (week_start date, label text, rated bigint, avg_rating numeric,
               satisfied_pct numeric, completed bigint, disputes bigint, disputed_pct numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public._dashboard_guard();
  p_weeks := least(greatest(coalesce(p_weeks, 6), 1), 52);
  return query
  with weeks as (
    select generate_series(
      date_trunc('week', now() at time zone p_tz) - make_interval(weeks => p_weeks - 1),
      date_trunc('week', now() at time zone p_tz), interval '1 week')::date as w
  ),
  sr as (
    select date_trunc('week', completed_at at time zone p_tz)::date w,
           count(*) done,
           count(overall_rating) rated,
           avg(overall_rating) avg_r,
           count(*) filter (where overall_rating >= 4) happy
    from service_requests
    where completed_at >= (select min(w) from weeks)::timestamp at time zone p_tz
    group by 1
  ),
  dp as (
    select date_trunc('week', created_at at time zone p_tz)::date w, count(*) n
    from disputes
    where created_at >= (select min(w) from weeks)::timestamp at time zone p_tz
    group by 1
  )
  select weeks.w, 'W' || to_char(weeks.w, 'IW'),
         coalesce(sr.rated, 0)::bigint,
         round(sr.avg_r, 2),
         round(100.0 * sr.happy / nullif(sr.rated, 0), 1),
         coalesce(sr.done, 0)::bigint,
         coalesce(dp.n, 0)::bigint,
         round(100.0 * coalesce(dp.n, 0) / nullif(sr.done, 0), 1)
  from weeks left join sr using (w) left join dp using (w)
  order by weeks.w;
end $$;

-- ─────────────────────────────────────────────────────────────
-- 5. Provider availability buckets (bottom status strip)
--    suspended: is_active = false
--    busy:      active + online + has an in-flight job
--    available: active + online + no in-flight job
--    offline:   active + not online
-- ─────────────────────────────────────────────────────────────
create or replace function public.admin_provider_availability()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public._dashboard_guard();
  with p as (
    select pr.id, coalesce(pr.is_active, true) active, coalesce(pr.is_online, false) online,
           exists (select 1 from service_requests s
                   where s.provider_id = pr.id
                     and s.status in ('accepted','en_route','arrived','in_progress','diagnosing','awaiting_approval')) on_job
    from providers pr
  )
  select jsonb_build_object(
    'available', count(*) filter (where active and online and not on_job),
    'busy',      count(*) filter (where active and online and on_job),
    'offline',   count(*) filter (where active and not online),
    'suspended', count(*) filter (where not active)
  ) into r from p;
  return r;
end $$;

-- Lock down execution: no anonymous access.
do $$
declare f text;
begin
  foreach f in array array[
    'public._dashboard_guard()',
    'public.admin_dashboard_kpis(text)',
    'public.admin_revenue_series(int, text)',
    'public.admin_service_type_breakdown(int)',
    'public.admin_satisfaction_weekly(int, text)',
    'public.admin_provider_availability()'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;
