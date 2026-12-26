# RYDEX Admin Portal — Frontend Architecture & UI Documentation

**Last Updated:** 22 October 2026  
**Status:** Production Ready  
**Framework:** React 18 / Vite / TypeScript / Tailwind CSS  

---

## 1. Executive Summary & Tech Stack

The **RYDEX Admin Portal** frontend is an enterprise-grade Single Page Application (SPA) designed for operations teams, verification officers, finance admins, and platform managers overseeing the RYDEX roadside assistance marketplace.

### Technology Stack
- **Core:** React 18, TypeScript (strict mode), Vite (fast HMR and optimized bundler)
- **Styling & UI:** Tailwind CSS, Radix UI primitives, Lucide React icons
- **Data Visualization:** Recharts (Revenue & Jobs combo charts, Service Types pie chart, Customer Satisfaction bar charts)
- **State & Data Layer:** Custom React hooks, Supabase JS Client (`@supabase/supabase-js`), REST/Edge Function invocations
- **API Documentation:** Embedded Swagger UI & Pretty-Swag (`/docs`, `public/pretty-swag.html`)

---

## 2. Architecture & Design Principles

```
┌────────────────────────────────────────────────────────────────────────┐
│                          RYDEX React Pages                             │
│  Dashboard | Customers | Providers | Verification | Operations | Jobs  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ consumes
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         Custom React Hooks                             │
│  useDashboardStats | useCustomers | useProviders | useLiveOperations   │
│  useVerificationQueue | useServiceRequests | useAuth                   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ calls
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Services Data Layer                             │
│  customerService | providerService | serviceRequestService             │
│  verificationService | liveOperationsService                           │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
          ┌─────────────────────────┴─────────────────────────┐
   Tier 1 │ (Primary)                                  Tier 2 │ (Direct DB Fallback)
          ▼                                                   ▼
┌───────────────────────────────────┐               ┌───────────────────────────────────┐
│       Supabase Edge Functions     │               │     Supabase PostgreSQL Tables    │
│    (functions.invoke('...'))      │               │   (from('table').select(...))     │
└───────────────────────────────────┘               └───────────────────────────────────┘
                                    │
                             Tier 3 │ (Offline / Demo Fallback)
                                    ▼
                        ┌───────────────────────────────┐
                        │      Local Mock Datastore     │
                        │     (src/data/mockData.ts)    │
                        └───────────────────────────────┘
```

### 1. Resilient Three-Tier Data Access Architecture
Every core module adheres to a resilient three-tier data fetching strategy:
1. **Tier 1 (Edge Function API):** Attempts to invoke dedicated Supabase Edge Functions (`/customers`, `/provider`, `/service-requests`, etc.) for server-side joins and aggregated statistics.
2. **Tier 2 (Direct DB Query):** If the Edge Function is unavailable, the service seamlessly falls back to direct Supabase PostgreSQL queries using the client SDK.
3. **Tier 3 (Curated Demo Data):** If the database is empty or unseeded, the UI displays rich, curated mock data from `src/data/mockData.ts`. This guarantees the portal never crashes, shows blank screens, or presents broken layouts during demonstrations or staging tests.

### 2. Live DB vs. Demo Mode Indicators
All key pages (Dashboard, Customers, Providers, Live Operations, Verification Queue) display a dynamic status badge:
- **🟢 Live Database:** Data is actively streaming from Supabase.
- **🟡 Demo Mode (Local Fallback):** Edge function or database connection fell back to local demonstration records.

---

## 3. Services Data Layer (`src/services/`)

The services layer abstracts API and database communication away from UI components:

| Service File | Key Functions | Description |
| :--- | :--- | :--- |
| **`customerService.ts`** | `getCustomers(params)`<br>`getCustomerById(id)`<br>`updateCustomerStatus(id, status, reason)` | Handles customer directory search, status filters (`active`, `pending`, `suspended`, `flagged`), customer detail queries with vehicle fleet and service history, and account status toggles. |
| **`providerService.ts`** | `getProviders(params)`<br>`getProviderById(id)`<br>`updateProviderStatus(id, status, reason)` | Manages provider directory, availability filters (`online`, `offline`), specialty search, full provider profile with documents, and suspension workflows. |
| **`serviceRequestService.ts`** | `getServiceRequests(params)`<br>`getServiceRequestById(id)`<br>`assignOrReassignProvider(reqId, provId)`<br>`cancelServiceRequest(reqId, reason)` | Paginated job search, multi-table joins, timeline reconstruction, manual provider assignment, and administrative cancellation. |
| **`liveOperationsService.ts`** | `getRecentWebhookEvents(limit)`<br>`getRecentRequestEvents(limit)`<br>`subscribeToLiveOperations(callbacks)`<br>`subscribeToRequestLocations(requestIds, callback)` | Streams database changes and request-scoped GPS broadcasts over Supabase Realtime; webhook simulators report backend failures. |
| **`verificationService.ts`** | `getVerificationQueue(params)`<br>`submitVerificationDecision(payload)` | Provider document verification workbench, approval/rejection of single documents or full applications, with required review notes. |
| **`financeService.ts`** | `getPayouts()`<br>`decidePayout(payload)`<br>`getRefunds()`<br>`decideRefund(payload)` | Loads and processes finance queues through the role-protected payout and refund Edge Functions. Amounts are converted from minor units for display. |
| **`platformSettingsService.ts`** | `getPlatformSettings()`<br>`updatePlatformSettings(settings)` | Reads and updates the backend-whitelisted platform and finance settings. |
| **`notificationService.ts`** | `getAdminNotifications()`<br>`markAllNotificationsRead()`<br>`sendAdminNotification(request)` | Loads admin notifications, marks them read, and sends user or audience notifications through the notification API. |

---

## 4. Custom React Hooks (`src/hooks/`)

Custom hooks encapsulate lifecycle, caching, loading states, and error handling:

### 1. `useDashboardStats()` (`src/hooks/useDashboardStats.ts`)
- Polls Supabase RPCs (`admin_dashboard_kpis`, `admin_revenue_series`, etc.) every 60 seconds.
- Returns headline KPIs, comparison percentage deltas, chart series, provider availability status counts, and live requests queue.
- Exposes manual `refresh()` method with loading spinner state.

### 2. `useCustomers(params)` & `useCustomerDetail(id)` (`src/hooks/useCustomers.ts`)
- Reactive search with debouncing.
- Status tab filtering (`all`, `active`, `pending`, `suspended`, `flagged`).
- Provides `isLive` flag and customer summary metrics (`total`, `active`, `pending`, `suspended`, `flagged`).
- `useCustomerDetail` loads the target customer, their vehicle records, and lifetime job history.

### 3. `useProviders(params)` & `useProviderDetail(id)` (`src/hooks/useProviders.ts`)
- Filters providers by verification status and availability (`online`/`offline`).
- Calculates ratings, completed jobs, and earnings.
- `useProviderDetail` loads provider documents (`verification_documents`), review statuses, and service history.

### 4. `useServiceRequests(params)` & `useServiceRequestDetail(id)` (`src/hooks/useServiceRequests.ts`)
- Search by ID, customer name, provider name, or location.
- Filters by lifecycle status and service type (`quick_repair`, `towing`, `not_sure`, `emergency`).
- `useServiceRequestDetail` reconstructs chronological event timelines, fee breakdowns, payment states, and dispute details.

### 5. `useLiveOperations()` (`src/hooks/useLiveOperations.ts`)
- Loads the current operations feed and listens to Supabase Postgres change events for requests, providers, request events, and payment webhooks.
- Subscribes to `tracking:<request-id>` broadcast channels for active requests and updates map pins with `location_update` GPS coordinates.
- Connects to the `operations-webhook` simulator for testing status and emergency events; failed requests are shown as errors rather than success.

### 6. `useVerificationQueue(initialTab)` (`src/hooks/useVerificationQueue.ts`)
- Manages queue states: `pending`, `under_review`, `verified`, `rejected`, `requires_update`.
- Handles document inspection and modal decision submissions.

### 7. `useAuth()` (`src/hooks/useAuth.ts`)
- Enforces session security and verifies caller roles against `public.admin_users`.
- Provides `hasRole(role)` and `hasAnyRole(roles)` permission checks.

### 8. Realtime & Admin Integrations
- Finance payout and refund queues use `process-payout` and `process-refund`; actions are confirmed and delegated to the backend for role checks, audit logging, and payment processing.
- Platform and finance settings use `platform-settings`. Only keys supported by its validation whitelist are editable in the UI.
- Admin role, activation, and password-reset actions use `admin-users` so self-change and last-super-admin protections remain server-enforced.
- The header reads and marks admin notifications through the notification endpoints, and invalidates its list when the current admin receives a Realtime insert.
- The Notifications settings tab sends in-app and optional push messages through `send-notification`.
- Customer detail's Contact Customer action opens request-scoped chat history, sends text messages, marks messages read, and refreshes on Realtime inserts with a five-second polling fallback. The deployed chat endpoint currently returns `403` for the tested admin session; backend authorization must explicitly permit the intended admin roles. The shared CORS allowlist now includes `PATCH`, but that change must be deployed before `/chat-messages/read` works cross-origin.
- The current OpenAPI contract does not expose an admin payments-list endpoint or dispute resolution/assignment endpoints. The Payments and Dispute Center screens still contain demo records/actions and need backend contracts before they can be safely wired.

---

## 5. Pages & User Workflows Overhaul

### 1. Dashboard (`src/pages/Dashboard.tsx`)
- **Headline KPI Cards:** Gross Merchandise Value (GMV), Platform Revenue, Completed Jobs, Active Requests, Pending Payouts, and Pending Disputes with period comparison deltas.
- **Provider Availability Strip:** Visual status bar indicating counts of `Available`, `Busy`, `Offline`, and `Suspended` providers.
- **Revenue & Jobs Chart:** Dual-axis chart displaying monthly GMV and job volume trends.
- **Service Types Distribution:** Pie chart breaking down requests across Quick Repair, Towing, Emergency, and Not Sure.
- **Customer Satisfaction & Dispute Rate:** Bar chart tracking weekly satisfaction percentages against dispute frequencies.
- **Live Requests Table:** Quick snapshot of active jobs requiring dispatch attention.

### 2. Customers Module
- **Customer Directory (`src/pages/customers/CustomerList.tsx`):**
  - Summary metric cards across all customer states.
  - Search bar matching name, email, or phone.
  - Tabbed filters: `All`, `Active`, `Pending`, `Suspended`, `Flagged`.
  - Paginated table showing customer name, contact, vehicle count, lifetime jobs, total spend (NGN), rating, and quick action menus.
- **Customer Detail (`src/pages/customers/CustomerDetail.tsx`):**
  - Profile card with avatar, registration date, and last active timestamp.
  - Registered vehicle fleet cards (make, model, year, plate number, color).
  - Service history table with status badges, dates, amounts, and ratings.
  - Account status management modal with reason input.

### 3. Providers & Verification Module
- **Provider Directory (`src/pages/providers/ProviderList.tsx`):**
  - Metrics cards: Total Providers, Active, Verified, Pending Verification, Online Now, Suspended.
  - Status filters, specialty tags, rating stars, and live availability toggles.
- **Provider Detail (`src/pages/providers/ProviderDetail.tsx`):**
  - Business details, experience years, bio, and service areas.
  - Uploaded verification documents gallery with review statuses (`Approved`, `Pending`, `Rejected`).
  - Performance metrics: total jobs, completed jobs, cancellation rate, earnings.
- **Verification Queue (`src/pages/providers/VerificationQueue.tsx`):**
  - Queue management tabs: `Pending (Needs Review)`, `Under Review`, `Requires Update`, `Verified`, `Rejected`.
  - Document preview modal with zoom/inspect features.
  - Decision action modal: Approve, Reject, or Request Changes with required feedback notes sent directly to the provider mobile app.

### 4. Operations & Dispatch Module
- **Live Operations Console (`src/pages/operations/LiveOperations.tsx`):**
  - Operational command center featuring active dispatch map simulation.
  - Active request cards with live status badges (`Matching`, `En Route`, `Arrived`, `In Progress`).
  - Live activity feed showing timeline transitions and provider GPS telemetry.
  - Emergency SOS banner for immediate escalation.
  - Simulation drawer for triggering test telemetry and webhooks.
- **Request List (`src/pages/operations/RequestList.tsx`):**
  - Tabular view of all service requests with multi-attribute filtering.
  - Service type pills (`Quick Repair`, `Towing`, `Emergency`, `Not Sure`).
  - Payment status indicators (`Pending`, `Held`, `Released`, `Refunded`, `Disputed`).
- **Job Detail (`src/pages/operations/JobDetail.tsx`):**
  - Complete chronological timeline of events (created, accepted, arrived, completed, cancelled).
  - Customer and assigned provider contact cards.
  - Vehicle specifications and reported problem categories.
  - Transparent pricing breakdown: Diagnosis Fee, Labour Fee, Parts Fee, RYDEX Platform Fee, and Total Amount (NGN).
  - Admin override actions: Reassign Provider or Cancel Request.

### 5. Administration & Audit
- **Admin Users (`src/pages/admin/AdminUsers.tsx`):**
  - Role-based administration directory.
  - Color-coded badges for `super_admin`, `operations_admin`, `verification_admin`, `finance_admin`, etc.
  - Invite new admin modal with role selector and password provisioning.
- **Audit Log (`src/pages/audit/AuditLog.tsx`):**
  - Tamper-evident log of all admin operations (document decisions, status updates, payouts, reassignments).
  - Searchable by actor, action type, and date range.
- **API Documentation (`src/pages/docs/ApiDocs.tsx` & `public/pretty-swag.html`):**
  - Interactive OpenAPI documentation rendered via Swagger UI and Scalar.

---

## 6. Design System & Utility Standards

### 1. UI Tokens & Class Mappings (`src/lib/constants.ts`)

#### Admin Role Badges
```typescript
export const ADMIN_ROLE_COLORS: Record<AdminRole, string> = {
  super_admin: 'bg-red-100 text-red-700',
  operations_admin: 'bg-blue-100 text-blue-700',
  verification_admin: 'bg-green-100 text-green-700',
  finance_admin: 'bg-amber-100 text-amber-700',
  support_admin: 'bg-purple-100 text-purple-700',
  content_admin: 'bg-teal-100 text-teal-700',
  analytics_admin: 'bg-indigo-100 text-indigo-700',
};
```

#### Request Status Badges
```typescript
export const REQUEST_STATUS_CONFIG: Record<RequestStatus, { label: string; className: string; dotColor: string }> = {
  new:               { label: 'New',               className: 'bg-blue-100 text-blue-700',     dotColor: 'bg-blue-500' },
  matching:          { label: 'Matching',          className: 'bg-purple-100 text-purple-700', dotColor: 'bg-purple-500' },
  provider_found:    { label: 'Provider Found',    className: 'bg-teal-100 text-teal-700',     dotColor: 'bg-teal-500' },
  accepted:          { label: 'Accepted',          className: 'bg-cyan-100 text-cyan-700',     dotColor: 'bg-cyan-500' },
  en_route:          { label: 'En Route',          className: 'bg-amber-100 text-amber-700',   dotColor: 'bg-amber-500' },
  arrived:           { label: 'Arrived',           className: 'bg-indigo-100 text-indigo-700', dotColor: 'bg-indigo-500' },
  diagnosing:        { label: 'Diagnosing',        className: 'bg-violet-100 text-violet-700', dotColor: 'bg-violet-500' },
  awaiting_approval: { label: 'Awaiting Approval', className: 'bg-yellow-100 text-yellow-700', dotColor: 'bg-yellow-500' },
  in_progress:       { label: 'In Progress',       className: 'bg-orange-100 text-orange-700', dotColor: 'bg-orange-500' },
  completed:         { label: 'Completed',         className: 'bg-green-100 text-green-700',   dotColor: 'bg-green-500' },
  cancelled:         { label: 'Cancelled',         className: 'bg-red-100 text-red-700',       dotColor: 'bg-red-500' },
  disputed:          { label: 'Disputed',          className: 'bg-red-100 text-red-800',       dotColor: 'bg-red-700' },
};
```

### 2. Formatters & Normalization (`src/lib/utils.ts`)
- **`formatCurrency(amount)`**: Formats numeric amounts into Nigerian Naira (e.g. `₦45,000`).
- **`formatDate(isoString)`**: Converts ISO timestamps to formatted dates (e.g. `22 Oct 2026`).
- **`formatDateTime(isoString)`**: Formats to date and time (e.g. `22 Oct 2026, 11:30`).
- **`normalizeStatus(rawStatus)`**: Normalizes legacy hyphenated or snake_case status strings into valid `RequestStatus` enums.
- **`normalizeServiceType(rawType)`**: Normalizes service categories to standard `ServiceType` keys.

---

## 7. Type Definitions (`src/types/index.ts`)

Synchronized TypeScript interfaces ensure type safety across database responses and UI components:
- `Customer`: Contact, status, vehicles list, total spend, rating, dispute counts.
- `Provider`: Business info, specialties, verification status, ratings, availability, earnings.
- `ServiceRequest`: Customer, provider, vehicle, fees breakdown, payment status, ratings.
- `VerificationDocument`: Document metadata, storage path, status, reviewer notes.
- `TimelineEvent`: Chronological milestone tracker with actor ID and status change notes.
- `AdminUser`: Administrative user profile and role assignment.

---

## 8. Development & Build Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts local Vite development server with Hot Module Replacement (HMR). |
| `npm run build` | Compiles and type-checks production TypeScript bundle into `dist/`. |
| `npm run preview` | Serves the production build locally for validation. |
| `npm run lint` | Runs ESLint across all TypeScript and TSX source files. |
| `npm run build:docs` | Re-compiles `supabase/functions/_shared/openapi.json` into `public/pretty-swag.html`. |
| `npm run seed:admin` | Provisions default admin accounts (`admin@rydex.ng` / `Admin@2026`). |
