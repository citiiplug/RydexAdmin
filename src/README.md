# Frontend Architecture & UI Documentation

For the complete, authoritative Frontend documentation, please refer to the primary root document:

👉 [**README_FRONTEND.md**](../README_FRONTEND.md)

### Quick Contents of README_FRONTEND.md:
1. **Executive Summary & Tech Stack** (React 18, Vite, TypeScript, Tailwind CSS, Recharts)
2. **Three-Tier Architecture & Fallbacks** (Edge Functions -> Supabase DB -> Local Mock Data)
3. **Services Data Layer** (`src/services/` - `customerService`, `providerService`, `serviceRequestService`, etc.)
4. **Custom React Hooks** (`src/hooks/` - `useDashboardStats`, `useCustomers`, `useProviders`, `useLiveOperations`, etc.)
5. **Pages & Workflows Overhaul** (Dashboard, Customers, Providers, Verification Queue, Live Operations, Job Detail)
6. **Design System & Utilities** (`src/lib/constants.ts`, `src/lib/utils.ts`)
7. **Development & Build Scripts** (`npm run dev`, `npm run build`, etc.)
