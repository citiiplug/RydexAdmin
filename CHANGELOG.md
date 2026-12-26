# RydexAdmin — Changelog & Implementation Notes

**Date:** 20 October 2026  
**Status:** Completed & Tested

---

## 1. Admin Authentication & User Provisioning

### Problem Identified
- Login attempts with `test.admin@rydex.test` failed with `Access denied. This account is not authorised to access the admin portal.`
- Root cause: The user existed in Supabase Auth (`auth.users`), but had no corresponding row in `public.admin_users`. The portal's `useAuth.ts` strictly enforces that an active record must exist in `admin_users` matching `auth.uid()`.
- Additionally, the UI's one-click "Demo Login" button was configured with `admin@rydex.ng` / `Admin@2026`, but that account did not exist in Supabase Auth.

### Changes Made
1. **Provisioned Admin Accounts**:
   - `admin@rydex.ng` (Password: `Admin@2026`): Created in Supabase Auth and added to `public.admin_users` with role `super_admin`. Powers the "Demo Login" button.
   - `test.admin@rydex.test` (Password: `Admin@2026`): Password reset and synchronized into `public.admin_users` with role `super_admin`.
2. **Automated Admin Seeding Script**:
   - Created [`scripts/seed-admin.js`](file:///home/shua/Documents/RydexAdmin/scripts/seed-admin.js) to automate creating/resetting admin accounts using the Supabase Service Role API.
   - Added `npm run seed:admin` script to [`package.json`](file:///home/shua/Documents/RydexAdmin/package.json).
   - Created reference SQL in [`supabase/seed_admin.sql`](file:///home/shua/Documents/RydexAdmin/supabase/seed_admin.sql).

---

## 2. Dashboard KPI Database Aggregation Functions

### Changes Made
Created and applied migration [`supabase/migrations/20261020000000_admin_dashboard_kpis.sql`](file:///home/shua/Documents/RydexAdmin/supabase/migrations/20261020000000_admin_dashboard_kpis.sql).  
All KPI calculations run server-side inside PostgreSQL for speed and security:

1. **`public._dashboard_guard()`**:
   - Security helper that allows calls only from active admin accounts (`public.is_admin()`) or service-role clients, raising error `42501` for anonymous or unauthenticated callers.
2. **`public.admin_dashboard_kpis(p_tz text default 'Africa/Lagos')`**:
   - Returns a single JSON object containing platform metrics: `totalCustomers`, `newCustomersMonth`, `newCustomersPrevMonth`, `pendingCustomers`, `suspendedCustomers`, `totalProviders`, `newProvidersMonth`, `newProvidersPrevMonth`, `pendingProviders`, `onlineProviders`, `activeRequests`, `activeJobs`, `unassignedRequests`, `completedToday`, `completedYesterday`, `cancelledToday`, `cancelledYesterday`, `avgAcceptMinutesToday`, `gmvToday`, `gmvYesterday`, `gmvMonth`, `gmvPrevMonth`, `platformFeeToday`, `platformFeeMonth`, `pendingPayouts`, `pendingDisputes`, `pendingRefunds`, `pendingRefundsAmount`, `openTickets`, and `generatedAt`.
3. **`public.admin_revenue_series(p_months int default 7, p_tz text default 'Africa/Lagos')`**:
   - Returns monthly `(month_start, label, gmv_minor, platform_fee_minor, jobs)` for the Revenue & Jobs chart.
4. **`public.admin_service_type_breakdown(p_days int default 30)`**:
   - Returns service type distribution `(service_type, requests, percent)` over a configurable time window.
5. **`public.admin_satisfaction_weekly(p_weeks int default 6, p_tz text default 'Africa/Lagos')`**:
   - Computes weekly customer satisfaction metrics `(week_start, label, rated, avg_rating, satisfied_pct, completed, disputes, disputed_pct)`.
6. **`public.admin_provider_availability()`**:
   - Real-time provider availability buckets: `available`, `busy` (online + active service request), `offline`, and `suspended`.

---

## 3. Edge Function & API Documentation

### Changes Made
1. **`supabase/functions/dashboard-stats/index.ts`**:
   - Refactored to delegate data aggregation to the PostgreSQL RPC functions.
   - Accepts query parameters: `months`, `weeks`, `days`, `live`, and `tz`.
   - Returns unified dashboard payload: `kpi` (amounts in major currency units), `changes` (deltas & percentage comparisons), `charts` (revenue, service types, satisfaction), `providerAvailability`, and `liveRequests`.
2. **`supabase/functions/_shared/openapi.json`**:
   - Updated the `/dashboard-stats` OpenAPI specification to document the expanded payload, query parameters, and schema definitions (`DashboardStats`, `Change`).
3. **`public/pretty-swag.html`**:
   - Re-compiled using `npm run build:docs` to reflect the updated OpenAPI specs in the Swagger UI.

---

## 4. Frontend Dashboard Integration

### Changes Made
1. **Created [`src/hooks/useDashboardStats.ts`](file:///home/shua/Documents/RydexAdmin/src/hooks/useDashboardStats.ts)**:
   - React hook to fetch dashboard stats directly from Supabase RPCs.
   - Supports auto-refresh (every 60 seconds) and manual refresh.
   - Includes graceful fallbacks to demo data if the database instance has zero records, ensuring charts never render empty or broken during demonstration.
2. **Updated [`src/pages/Dashboard.tsx`](file:///home/shua/Documents/RydexAdmin/src/pages/Dashboard.tsx)**:
   - Connected all KPI cards, Revenue chart, Service Types pie chart, Satisfaction bar chart, Live Requests table, and Provider Availability status strip to the hook.
   - Added manual **Refresh** button with loading animation.
   - Added dynamic **Live DB** / **Demo** status badge.
   - Updated date display to format the current date dynamically.

---

## 5. Verification & Testing

- Verified all 5 PostgreSQL RPC functions execute successfully with both service role and authenticated admin credentials.
- Verified anonymous callers are rejected by `_dashboard_guard`.
- Verified production build compiles cleanly with `npm run build` (Vite + TypeScript).
