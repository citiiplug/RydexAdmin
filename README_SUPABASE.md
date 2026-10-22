# RYDEX Admin Portal — Supabase Backend Documentation

**Last Updated:** 22 October 2026  
**Status:** Production Ready & Deployed  
**Supabase Project ID:** `axdzpemhvtnshjivczeu`  

---

## 1. Executive Summary & Architecture

The **RYDEX Admin Portal** backend runs on **Supabase** (PostgreSQL 15+, Supabase Auth, Row Level Security, Deno Edge Functions, and Supabase Realtime). 

Recent developments expanded the backend from basic authentication into an enterprise-grade administrative engine supporting:
- **Server-Side Aggregations & KPIs:** Heavy computations and chart data series run inside PostgreSQL via `SECURITY DEFINER` RPCs for sub-100ms response times.
- **Microservices Edge Functions Suite:** 14 purpose-built Deno/TypeScript Edge Functions handle administration, customer management, provider onboarding, live dispatch, finance, webhooks, and notifications.
- **Robust Role-Based Access Control (RBAC):** Multi-tiered role enforcement (`super_admin`, `operations_admin`, `verification_admin`, `finance_admin`, etc.) verified on every request via `public.admin_users`.
- **Automated Deployment Pipeline:** Standalone deployment scripts deploy Edge Functions directly to the Supabase Management API without requiring local Docker or Deno installs.
- **OpenAPI 3.0 & Interactive Swagger Documentation:** Fully documented API schema accessible via `/api-docs` or embedded within the admin interface.

```
                           ┌────────────────────────────────────────┐
                           │         RYDEX Admin Frontend           │
                           │       (React 18 / Vite / TS)           │
                           └──────────────────┬─────────────────────┘
                                              │
                    ┌─────────────────────────┴─────────────────────────┐
                    ▼                                                   ▼
       ┌────────────────────────┐                          ┌────────────────────────┐
       │ Supabase Edge Functions│                          │ Supabase PostgreSQL DB │
       │     (Deno / TS)        │                          │      (v15+ / RPCs)     │
       ├────────────────────────┤                          ├────────────────────────┤
       │ • /customers           │                          │ • admin_dashboard_kpis │
       │ • /provider            │                          │ • admin_revenue_series │
       │ • /service-requests    │◄────────────────────────►│ • admin_provider_avail │
       │ • /operations-webhook  │   Service Role / JWT     │ • _dashboard_guard()   │
       │ • /provider-verif...   │                          │ • RLS & Audit Logs     │
       │ • /dashboard-stats     │                          │ • admin_gap_tables.sql │
       └────────────────────────┘                          └────────────────────────┘
                    ▲                                                   ▲
                    │                                                   │
     Webhooks / GPS │                                    Realtime Event │
                    │                                    Broadcasting   │
       ┌────────────┴───────────┐                          ┌────────────┴───────────┐
       │ External Clients       │                          │ Provider / Customer    │
       │ (Paystack / Mobile GPS)│                          │ Mobile Applications    │
       └────────────────────────┘                          └────────────────────────┘
```

---

## 2. Database Changes & Migrations

### Migration 1: Admin Gap Tables (`supabase/migrations/20261019000000_admin_gap_tables.sql`)
This migration bridged the gap between consumer-facing mobile app tables and portal administrative requirements.

#### 1. Security & RBAC Functions
- **`public.is_admin(p_roles text[] default null) -> boolean`**:  
  Checks if the calling user (`auth.uid()`) has an active record in `public.admin_users`. Supports optional role filtering with automatic `super_admin` bypass.

#### 2. Table Extensions
- **`public.user_profiles`**: Added administrative status tracking:
  - `status text default 'active'` (`active`, `suspended`, `flagged`)
  - `status_reason text`
  - `status_changed_at timestamptz`
  - `last_active_at timestamptz`
- **`public.providers`**: Added multi-stage verification fields:
  - `verification_status text default 'pending'` (`pending`, `under_review`, `verified`, `rejected`, `requires_update`)
  - `verification_notes text`
  - `verified_at timestamptz`
  - `verified_by uuid references public.admin_users(id)`
  - `suspended_reason text`
- **`public.disputes`**: Added assignment and financial tracking:
  - `assigned_to uuid references public.admin_users(id)`
  - `amount_minor bigint`
- **`public.service_requests`**: Added dispatch tracking:
  - `cancel_reason text`
  - `cancelled_at timestamptz`
  - `assigned_by uuid references public.admin_users(id)`

#### 3. New Dedicated Tables
| Table Name | Description | Key Columns |
| :--- | :--- | :--- |
| `public.verification_documents` | Document uploads for provider onboarding | `id`, `provider_id`, `doc_type`, `storage_path`, `status` (`pending`, `approved`, `rejected`), `reviewer_id`, `review_notes`, `expires_at` |
| `public.refunds` | Refund processing and dispute resolution | `id`, `dispute_id`, `request_id`, `customer_id`, `amount_minor`, `status`, `paystack_reference`, `processed_by` |
| `public.platform_settings` | Dynamic platform commission & fees | `key` (PK), `value` (JSONB), `description`, `updated_by`, `updated_at` |
| `public.promotions` | Promo codes and discount management | `id`, `code`, `discount_percent`, `valid_from`, `valid_until`, `is_active` |
| `public.support_tickets` | In-app support ticketing | `id`, `user_id`, `category`, `status`, `priority`, `assigned_to` |
| `public.support_ticket_messages`| Ticket conversation history | `id`, `ticket_id`, `sender_id`, `message`, `attachments` |
| `public.broadcasts` | In-app announcements & push notices | `id`, `title`, `body`, `target_audience`, `created_by` |
| `public.payment_webhook_events` | Raw Paystack webhook audit log | `id`, `event_type`, `payload` (JSONB), `processed`, `created_at` |

---

### Migration 2: Dashboard KPI Aggregations (`supabase/migrations/20261020000000_admin_dashboard_kpis.sql`)
Replaces expensive client-side table scans with PostgreSQL server-side aggregation functions running under `SECURITY DEFINER`.

1. **`public._dashboard_guard()`**:
   - Internal security helper that checks `public.is_admin()`. Raises error code `42501` (Forbidden) for unauthorized or anonymous callers.
2. **`public.admin_dashboard_kpis(p_tz text default 'Africa/Lagos') -> jsonb`**:
   - Aggregates platform-wide headline KPIs in one query:
     - Customer counts (`totalCustomers`, `newCustomersMonth`, `pendingCustomers`, `suspendedCustomers`)
     - Provider counts (`totalProviders`, `newProvidersMonth`, `onlineProviders`, `pendingProviders`)
     - Request activity (`activeRequests`, `activeJobs`, `unassignedRequests`, `completedToday`, `cancelledToday`)
     - Financials (`gmvToday`, `gmvYesterday`, `gmvMonth`, `platformFeeToday`, `platformFeeMonth`, `pendingPayouts`, `pendingRefunds`)
     - Service metrics (`avgAcceptMinutesToday`, `openTickets`, `pendingDisputes`)
3. **`public.admin_revenue_series(p_months int default 7, p_tz text default 'Africa/Lagos')`**:
   - Returns monthly time-series records: `(month_start, label, gmv_minor, platform_fee_minor, jobs)` for the Revenue & Jobs chart.
4. **`public.admin_service_type_breakdown(p_days int default 30)`**:
   - Computes distribution percentages across service categories (`quick_repair`, `towing`, `emergency`, `not_sure`).
5. **`public.admin_satisfaction_weekly(p_weeks int default 6, p_tz text default 'Africa/Lagos')`**:
   - Computes weekly customer satisfaction metrics `(week_start, label, rated, avg_rating, satisfied_pct, completed, disputes, disputed_pct)`.
6. **`public.admin_provider_availability()`**:
   - Classifies active providers into live availability buckets: `available`, `busy` (online with active request), `offline`, and `suspended`.

---

## 3. Edge Functions Suite (`supabase/functions/`)

All Edge Functions are implemented in TypeScript for the **Deno runtime** using shared helper modules in `supabase/functions/_shared/`.

### Summary of Edge Functions

| Function | Method | Auth / Role | Description |
| :--- | :--- | :--- | :--- |
| **`customers`** | `GET` | Admin (`is_admin`) | Paginated customer directory with search & status filters, or single customer by `id` with vehicles & job history. |
| **`provider`** | `GET` | Admin (`is_admin`) | Paginated provider directory with specialty/online filters, or single provider by `id` with verification documents & earnings. |
| **`service-requests`** | `GET` | Admin (`is_admin`) | Paginated service requests with customer/provider lookups, or single request by `id` with full event timeline & payment details. |
| **`operations-webhook`** | `POST` | Public / Gateway | Ingests live telemetry: GPS location updates (`provider.location`), status transitions (`request.status_update`), and SOS (`emergency.alert`). |
| **`provider-verification`**| `GET`, `POST` | Admin (`verification_admin`) | `GET`: lists queue and document stats. `POST`: approves/rejects single documents or entire provider applications with audit trail and notification. |
| **`dashboard-stats`** | `GET` | Admin (`is_admin`) | REST gateway returning unified analytics (KPIs, percentage deltas, chart series, availability). |
| **`admin-users`** | `GET`, `PATCH`| Super Admin (`super_admin`) | Lists all admin accounts, updates admin roles, and deactivates accounts. |
| **`create-admin`** | `POST` | Super Admin (`super_admin`) | Provisions new admin in Supabase Auth and inserts into `public.admin_users`. |
| **`account-status`** | `POST` | Admin (`super_admin`, `support_admin`)| Updates status (`active`, `suspended`, `flagged`) of customer or provider accounts. |
| **`assign-provider`** | `POST` | Operations Admin (`operations_admin`)| Manually assigns or reassigns verified providers to service requests, or cancels requests. |
| **`process-payout`** | `POST` | Finance Admin (`finance_admin`) | Processes provider earnings payout via Paystack Transfers API. |
| **`process-refund`** | `POST` | Finance Admin (`finance_admin`) | Issues customer refunds for disputed jobs via Paystack Refund API. |
| **`platform-settings`** | `GET`, `POST` | Admin (`super_admin`) | Reads and updates global platform configuration (commissions, base fees). |
| **`payment-webhook`** | `POST` | Public (Paystack) | Validates Paystack HMAC SHA512 signature and updates payment/job records. |
| **`send-notification`** | `POST` | Admin (`support_admin`, `super_admin`)| Sends push or in-app notifications to customers/providers, or broadcasts system-wide. |
| **`api-docs`** | `GET` | Public | Serves interactive Swagger UI, Scalar API Reference, or raw OpenAPI 3.0 JSON. |

---

### Detailed Edge Function Breakdown

#### 1. `customers` (`supabase/functions/customers/index.ts`)
- **Query Parameters:**
  - `id` (UUID, optional): When supplied, fetches full profile, registered vehicles (`public.vehicles`), completed/ongoing requests (`public.service_requests`), total spend, and dispute count.
  - `search` (string, optional): Case-insensitive search matching name, email, or phone.
  - `status` (string, optional): Filter by `active`, `pending`, `suspended`, or `flagged`.
  - `limit` & `offset`: Standard pagination parameters.
- **Output:** Returns customer profile list with summary statistics card counts (`total`, `active`, `pending`, `suspended`, `flagged`).

#### 2. `provider` (`supabase/functions/provider/index.ts`)
- **Query Parameters:**
  - `id` (UUID, optional): Returns provider details, contact info from `user_profiles`, uploaded documents from `verification_documents`, completed job count, rating, and total earnings.
  - `search` (string, optional): Searches `business_name`, `business_phone`, or `bio`.
  - `status` (string, optional): Filter by `active`, `online`, `offline`, `suspended`, `pending`, or `verified`.
  - `verification_status` (string, optional): Filter by `pending`, `under_review`, `verified`, `rejected`, or `requires_update`.
- **Output:** Provider directory with status metrics card counts (`total`, `active`, `verified`, `pending`, `online`, `suspended`).

#### 3. `service-requests` (`supabase/functions/service-requests/index.ts`)
- **Query Parameters:**
  - `id` (UUID, optional): Full 360-degree job detail:
    - Customer profile & contact
    - Assigned provider profile & specialty
    - Associated vehicle details
    - Chronological event timeline reconstructed from `public.request_events` and lifecycle milestone timestamps
    - Associated dispute details (`public.disputes`)
    - Payment transaction status (`public.payments`)
  - `status`: Filters by `matching`, `en_route`, `arrived`, `in_progress`, `completed`, `cancelled`, `disputed`.
  - `service_type`: Filters by `quick_repair`, `towing`, `not_sure`, `emergency`.
  - `provider_id` & `customer_id`: Scopes requests to a specific actor.
- **Output:** Paginated service requests joined with customer and provider info, plus status counters.

#### 4. `operations-webhook` (`supabase/functions/operations-webhook/index.ts`)
- **Method:** `POST`
- **Supported Event Payloads:**
  1. `provider.location`:
     ```json
     { "event": "provider.location", "data": { "provider_id": "...", "latitude": 6.5244, "longitude": 3.3792, "is_online": true } }
     ```
     Updates provider GPS coordinates (`current_lat`, `current_lng`, `location_updated_at`) in `public.providers`.
  2. `request.status_update`:
     ```json
     { "event": "request.status_update", "data": { "request_id": "...", "status": "en_route", "actor_id": "..." } }
     ```
     Transitions job status, sets milestone timestamps (`accepted_at`, `completed_at`, `cancelled_at`), and appends an immutable record into `public.request_events`.
  3. `emergency.alert`:
     ```json
     { "event": "emergency.alert", "data": { "request_id": "...", "note": "Customer vehicle stalled on bridge" } }
     ```
     Upgrades job to `emergency` service type, writes an emergency timeline event, and generates a high-priority system notification.

#### 5. `provider-verification` (`supabase/functions/provider-verification/index.ts`)
- **GET Request:** Returns verification applicants enriched with personal profiles and document arrays, plus queue counters (`pending`, `under_review`, `verified`, `rejected`, `requires_update`).
- **POST Request (Two Modes):**
  - **Mode A (Single Document Decision):**
    ```json
    { "document_id": "<uuid>", "decision": "approve" | "reject", "notes": "Clear license photo" }
    ```
    Updates document status in `public.verification_documents` and writes an audit log.
  - **Mode B (Provider Application Decision):**
    ```json
    { "provider_id": "<uuid>", "decision": "approve" | "reject" | "request_update" | "start_review", "notes": "..." }
    ```
    Updates `providers.verification_status`, toggles `is_verified`, mirrors decision onto pending documents, issues automated notification via `notifyUser`, and logs to `public.audit_logs`.

---

## 4. Shared Infrastructure (`supabase/functions/_shared/`)

- **`auth.ts`**:
  - `requireAdmin(req, allowedRoles)`: Extracts JWT Bearer token, validates against Supabase Auth (`/auth/v1/user`), queries `public.admin_users` for active status, and enforces role restrictions.
  - `serviceClient()`: Instantiates Supabase admin client using `SUPABASE_SERVICE_ROLE_KEY`.
  - `notifyUser(db, userId, type, title, body)`: Writes in-app notifications to `public.notifications`.
  - `audit(ctx, action, entityType, entityId, details)`: Appends tamper-evident audit records to `public.audit_logs`.
- **`http.ts`**:
  - Standardized JSON responses (`json(body, status)`), body parser (`readBody`), UUID validator (`uuid`), pagination parser (`pagination`), enum checker (`oneOf`), string trimmer (`text`), and `HttpError` handler.
- **`cors.ts`**: Standard CORS headers allowing secure browser calls from the admin portal origin.
- **`paystack.ts`**: Helper library executing Paystack Transfers, Transfer Recipients, and Refund APIs.
- **`openapi.json`**: Comprehensive OpenAPI 3.0.3 specification documenting all 14 Edge Functions, request schemas, parameters, and response structures.

---

## 5. Deployment Scripts (`scripts/`)

The repository includes standalone Node.js deployment scripts that interact with the **Supabase Management API** (`PATCH https://api.supabase.com/v1/projects/:projectId/functions/:functionName`):

| Script | Command | Target Function |
| :--- | :--- | :--- |
| `deploy-customers.js` | `node scripts/deploy-customers.js` | `customers` |
| `deploy-provider.js` | `node scripts/deploy-provider.js` | `provider` |
| `deploy-service-requests.js` | `node scripts/deploy-service-requests.js` | `service-requests` |
| `deploy-operations-webhook.js`| `node scripts/deploy-operations-webhook.js`| `operations-webhook` |
| `deploy-swagger.js` | `node scripts/deploy-swagger.js` | `api-docs` & `swagger` |
| `seed-admin.js` | `npm run seed:admin` | Provisions default admin accounts |
| `build-docs.js` | `npm run build:docs` | Compiles OpenAPI spec into `public/pretty-swag.html` |

### Environment Variables for Deployment
```env
SUPABASE_URL=https://axdzpemhvtnshjivczeu.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_PROJECT_ID=axdzpemhvtnshjivczeu
SUPABASE_ACCESS_TOKEN=sbp_fce8dfc8475b931c85a9f4e9c3ccd59717946979
```

---

## 6. How to Test & Verify Backend Changes

### 1. Test Edge Functions via cURL
Retrieve an admin JWT token by logging in, then invoke any function:

```bash
# Test customers list
curl -X GET "https://axdzpemhvtnshjivczeu.supabase.co/functions/v1/customers?limit=10" \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"

# Test single customer detail
curl -X GET "https://axdzpemhvtnshjivczeu.supabase.co/functions/v1/customers?id=<CUSTOMER_UUID>" \
  -H "Authorization: Bearer <ADMIN_JWT_TOKEN>"

# Test live operations telemetry webhook
curl -X POST "https://axdzpemhvtnshjivczeu.supabase.co/functions/v1/operations-webhook" \
  -H "Content-Type: application/json" \
  -d '{
    "event": "provider.location",
    "data": {
      "provider_id": "00000000-0000-0000-0000-000000000000",
      "lat": 6.5244,
      "lng": 3.3792
    }
  }'
```

### 2. Test PostgreSQL RPCs in Supabase SQL Editor
```sql
-- Test Headline KPIs
select public.admin_dashboard_kpis('Africa/Lagos');

-- Test 7-Month Revenue Chart Data
select * from public.admin_revenue_series(7, 'Africa/Lagos');

-- Test Provider Availability
select * from public.admin_provider_availability();
```

### 3. View API Documentation
- Open `/docs` on the running admin portal.
- Or visit `https://axdzpemhvtnshjivczeu.supabase.co/functions/v1/api-docs` for Swagger UI.
- Or visit `https://axdzpemhvtnshjivczeu.supabase.co/functions/v1/api-docs?ui=scalar` for modern Scalar documentation.
