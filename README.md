# RYDEX Admin Portal

**Last Updated:** 20 October 2026

Operations and platform management portal for RYDEX — the on-demand roadside assistance and vehicle service marketplace.

---

## Quick Start

### 1. Prerequisites
- Node.js (v18+) & npm

### 2. Installation
```sh
npm install
```

### 3. Environment Configuration
Ensure your `.env` contains the Supabase connection parameters:
```env
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SUPABASE_PROJECT_ID=<your-project-id>
SUPABASE_ACCESS_TOKEN=<your-supabase-cli-token>
```

### 4. Seed Default Admin Users
To provision admin accounts in Supabase Auth and `public.admin_users`, run:
```sh
npm run seed:admin
```

This provisions two admin accounts:

| Account | Email | Password | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Demo Admin** | `admin@rydex.ng` | `Admin@2026` | `super_admin` | Pre-filled by the **🚀 Demo Login** button on the login screen |
| **Test Admin** | `test.admin@rydex.test` | `Admin@2026` | `super_admin` | Secondary test admin account |

### 5. Start Development Server
```sh
npm run dev
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite local development server with HMR |
| `npm run build` | Compiles production TypeScript bundle |
| `npm run seed:admin` | Seeds/resets default admin users in Supabase (`scripts/seed-admin.js`) |
| `npm run build:docs` | Generates Swagger / OpenAPI documentation HTML (`scripts/build-docs.js`) |
| `npm run lint` | Runs ESLint |
| `npm run preview` | Previews the production build locally |

---

## Architecture & Key Components

### 1. Admin Authentication & Role Enforcement
- **Auth Guard:** Protected routes verify session and query `public.admin_users` to confirm the user has an active admin record.
- **Roles:** `super_admin`, `operations_admin`, `verification_admin`, `finance_admin`, `support_admin`, `content_admin`, `analytics_admin`.
- **Audit Logs:** All admin sign-ins, logouts, and operational actions are logged to `public.audit_logs`.

### 2. Dashboard KPIs & Server Aggregations
All heavy KPI and chart computations run directly inside PostgreSQL via SECURITY DEFINER functions in `supabase/migrations/20261020000000_admin_dashboard_kpis.sql`:
- `public.admin_dashboard_kpis(p_tz)` — Headline metrics, GMV, platform fees, pending queues, and period comparison deltas.
- `public.admin_revenue_series(p_months, p_tz)` — Monthly GMV, fees, and job volume for the Revenue & Jobs chart.
- `public.admin_service_type_breakdown(p_days)` — Service type breakdown percentages.
- `public.admin_satisfaction_weekly(p_weeks, p_tz)` — Weekly customer ratings and dispute rates.
- `public.admin_provider_availability()` — Available, busy, offline, and suspended provider counts.

The frontend consumes these via the custom hook `src/hooks/useDashboardStats.ts`, which auto-refreshes data and provides seamless fallback to demo data if the database instance is unseeded.

### 3. Edge Functions & OpenAPI Docs
Backend edge functions are located in `supabase/functions/`:
- `dashboard-stats` — Returns unified dashboard payload (KPIs, series, live requests).
- `create-admin` & `admin-users` — Admin management and role assignment.
- `provider-verification` — Provider document verification workflow.
- `process-payout` & `process-refund` — Finance & dispute resolution.
- `platform-settings` — Dynamic platform commission and fee settings.
- `payment-webhook` — Paystack webhook handling.
- `send-notification` — User & broadcast notifications.

View interactive API documentation at `/docs` or open `public/pretty-swag.html`.

---

## Detailed Documentation Guides

For comprehensive technical documentation and implementation details on recent updates:

- 🗄️ [**Supabase Backend Documentation (README_SUPABASE.md)**](./README_SUPABASE.md)  
  *Covers database migrations, PostgreSQL RPCs, all 14 Edge Functions, webhooks, shared utilities, and automated deployment scripts.*

- 🖥️ [**Frontend Architecture & UI Documentation (README_FRONTEND.md)**](./README_FRONTEND.md)  
  *Covers React 18 / Vite / TypeScript architecture, custom hooks, three-tier data resilience, services layer, pages overhaul, design tokens, and verification workflows.*

---

## Recent Updates
For a full breakdown of recent fixes and features, see [CHANGELOG.md](./CHANGELOG.md) (Updated: 22 October 2026).
