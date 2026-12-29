import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";

import AuthGuard from "@/components/features/AuthGuard";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import ResetPassword from "./pages/auth/ResetPassword";
import Dashboard from "./pages/Dashboard";
import CustomerList from "./pages/customers/CustomerList";
import CustomerDetail from "./pages/customers/CustomerDetail";
import ProviderList from "./pages/providers/ProviderList";
import ProviderDetail from "./pages/providers/ProviderDetail";
import VerificationQueue from "./pages/providers/VerificationQueue";
import LiveOperations from "./pages/operations/LiveOperations";
import RequestList from "./pages/operations/RequestList";
import JobDetail from "./pages/operations/JobDetail";
import Payments from "./pages/finance/Payments";
import Payouts from "./pages/finance/Payouts";
import Refunds from "./pages/finance/Refunds";
import DisputeCenter from "./pages/disputes/DisputeCenter";
import Analytics from "./pages/analytics/Analytics";
import AuditLog from "./pages/audit/AuditLog";
import AdminUsers from "./pages/admin/AdminUsers";
import Settings from "./pages/settings/Settings";
import ApiDocs from "./pages/docs/ApiDocs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import DeleteAccount from "./pages/DeleteAccount";

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}

const Protected = ({ element }: { element: React.ReactNode }) => (
  <AuthGuard>{element}</AuthGuard>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="rydex-theme">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/docs" element={<ApiDocs />} />
          <Route path="/api-docs" element={<ApiDocs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/delete-account" element={<DeleteAccount />} />

          {/* Protected admin routes */}
          <Route path="/dashboard" element={<Protected element={<Dashboard />} />} />

          {/* Customers */}
          <Route path="/customers" element={<Protected element={<CustomerList />} />} />
          <Route path="/customers/:id" element={<Protected element={<CustomerDetail />} />} />

          {/* Providers */}
          <Route path="/providers" element={<Protected element={<ProviderList />} />} />
          <Route path="/providers/:id" element={<Protected element={<ProviderDetail />} />} />
          <Route path="/providers/verification" element={<Protected element={<VerificationQueue />} />} />

          {/* Operations */}
          <Route path="/operations/live" element={<Protected element={<LiveOperations />} />} />
          <Route path="/requests" element={<Protected element={<RequestList />} />} />
          <Route path="/jobs" element={<Protected element={<RequestList />} />} />
          <Route path="/jobs/:id" element={<Protected element={<JobDetail />} />} />
          <Route path="/towing" element={<Protected element={<RequestList />} />} />
          <Route path="/not-sure" element={<Protected element={<RequestList />} />} />

          {/* Finance */}
          <Route path="/finance/payments" element={<Protected element={<Payments />} />} />
          <Route path="/finance/payouts" element={<Protected element={<Payouts />} />} />
          <Route path="/finance/refunds" element={<Protected element={<Refunds />} />} />
          <Route path="/finance/commission" element={<Protected element={<Settings />} />} />

          {/* Disputes */}
          <Route path="/disputes" element={<Protected element={<DisputeCenter />} />} />

          {/* Platform */}
          <Route path="/vehicles" element={<Protected element={<CustomerList />} />} />
          <Route path="/reviews" element={<Protected element={<CustomerList />} />} />
          <Route path="/notifications" element={<Protected element={<Dashboard />} />} />
          <Route path="/support" element={<Protected element={<DisputeCenter />} />} />
          <Route path="/promotions" element={<Protected element={<Settings />} />} />

          {/* Admin */}
          <Route path="/analytics" element={<Protected element={<Analytics />} />} />
          <Route path="/audit" element={<Protected element={<AuditLog />} />} />
          <Route path="/admin-users" element={<Protected element={<AdminUsers />} />} />
          <Route path="/settings" element={<Protected element={<Settings />} />} />

          <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
