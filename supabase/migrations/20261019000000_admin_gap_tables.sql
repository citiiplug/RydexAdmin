-- RYDEX Admin: tables/columns required by the admin portal that did not exist yet.
-- Safe to re-run (IF NOT EXISTS everywhere). Apply with `supabase db push` or the SQL editor.

-- ─────────────────────────────────────────────────────────────
-- Helper: is the calling auth user an active admin (optionally of given roles)?
-- ─────────────────────────────────────────────────────────────
create or replace function public.is_admin(p_roles text[] default null)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users a
    where a.id = auth.uid() and a.is_active
      and (p_roles is null or a.role = 'super_admin' or a.role = any (p_roles))
  );
$$;

-- ─────────────────────────────────────────────────────────────
-- Extend existing tables
-- ─────────────────────────────────────────────────────────────
alter table public.user_profiles
  add column if not exists status text not null default 'active',          -- active|suspended|flagged
  add column if not exists status_reason text,
  add column if not exists status_changed_at timestamptz,
  add column if not exists last_active_at timestamptz;

alter table public.providers
  add column if not exists verification_status text not null default 'pending', -- pending|under_review|verified|rejected|requires_update
  add column if not exists verification_notes text,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid references public.admin_users(id),
  add column if not exists suspended_reason text;

alter table public.disputes
  add column if not exists assigned_to uuid references public.admin_users(id),
  add column if not exists amount_minor bigint;

alter table public.service_requests
  add column if not exists cancel_reason text,
  add column if not exists cancelled_at timestamptz,
  add column if not exists assigned_by uuid references public.admin_users(id);

-- ─────────────────────────────────────────────────────────────
-- New tables
-- ─────────────────────────────────────────────────────────────
create table if not exists public.verification_documents (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  doc_type text not null,               -- id_card|drivers_license|business_reg|certification|proof_of_address
  storage_path text not null,           -- path in a private bucket
  status text not null default 'pending', -- pending|approved|rejected
  reviewer_id uuid references public.admin_users(id),
  review_notes text,
  expires_at date,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists verification_documents_provider_idx on public.verification_documents(provider_id);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id),
  request_id uuid references public.service_requests(id),
  dispute_id uuid references public.disputes(id),
  requested_by uuid,                    -- customer or admin auth id
  amount_minor bigint not null check (amount_minor > 0),
  reason text,
  status text not null default 'requested', -- requested|approved|rejected|processing|processed|failed
  reviewer_id uuid references public.admin_users(id),
  review_notes text,
  gateway_reference text,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists refunds_status_idx on public.refunds(status);
create index if not exists refunds_payment_idx on public.refunds(payment_id);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_by uuid references public.admin_users(id),
  updated_at timestamptz not null default now()
);
insert into public.platform_settings(key, value, description) values
  ('commission_rate_percent',        '10'::jsonb,  'General commission on gross transaction value'),
  ('towing_commission_rate_percent', '8'::jsonb,   'Commission for towing jobs'),
  ('diagnosis_fee_minor',            '500000'::jsonb, 'Default diagnosis fee in minor units (kobo)'),
  ('auto_approve_refund_below_minor','1000000'::jsonb,'Refunds below this amount are auto-approved'),
  ('currency',                       '"NGN"'::jsonb,'Platform currency')
on conflict (key) do nothing;

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  discount_type text not null check (discount_type in ('percent','fixed')),
  discount_value numeric not null check (discount_value > 0),
  max_redemptions integer,
  redeemed_count integer not null default 0,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  created_by uuid references public.admin_users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  request_id uuid references public.service_requests(id),
  subject text not null,
  category text,
  priority text not null default 'medium',  -- low|medium|high|critical
  status text not null default 'open',      -- open|pending|resolved|closed
  assigned_to uuid references public.admin_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists support_tickets_status_idx on public.support_tickets(status);

create table if not exists public.support_ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null,
  is_admin boolean not null default false,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.broadcasts (
  id uuid primary key default gen_random_uuid(),
  audience text not null,               -- user|all_customers|all_providers
  category text not null default 'service', -- service|chat|marketing
  title text not null,
  body text not null,
  recipients integer not null default 0,
  push_sent integer not null default 0,
  sent_by uuid references public.admin_users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_webhook_events (
  event_hash text primary key,          -- sha256 of raw body, gives idempotency
  gateway text not null,
  event_type text,
  payload jsonb,
  received_at timestamptz not null default now()
);

-- Customers = profiles that are NOT admin accounts (admins get a user_profiles row
-- with user_type 'customer' on sign-up) and NOT providers. Use this for counts/lists.
create or replace view public.customer_profiles as
  select p.*
  from public.user_profiles p
  where p.user_type = 'customer'
    and not exists (select 1 from public.admin_users a where a.id = p.id)
    and not exists (select 1 from public.providers pr where pr.id = p.id);

-- Reviews page = read model over completed requests that were rated.
create or replace view public.reviews as
  select id as request_id, customer_id, provider_id, provider_name,
         overall_rating, punctuality_rating, professionalism_rating, quality_rating,
         review_text, satisfaction, completed_at
  from public.service_requests
  where overall_rating is not null;

-- ─────────────────────────────────────────────────────────────
-- RLS: admins (via is_admin) can read; all writes go through edge functions (service role).
-- ─────────────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array['verification_documents','refunds','platform_settings','promotions',
                           'support_tickets','support_ticket_messages','broadcasts','payment_webhook_events']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists admin_read on public.%I', t);
    execute format('create policy admin_read on public.%I for select using (public.is_admin())', t);
  end loop;
end $$;

-- Providers may read their own documents.
drop policy if exists owner_read on public.verification_documents;
create policy owner_read on public.verification_documents for select using (provider_id = auth.uid());
-- Customers may read their own refunds / tickets.
drop policy if exists owner_read on public.refunds;
create policy owner_read on public.refunds for select using (requested_by = auth.uid());
drop policy if exists owner_read on public.support_tickets;
create policy owner_read on public.support_tickets for select using (user_id = auth.uid());
