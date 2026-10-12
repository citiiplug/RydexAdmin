import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Customers */}
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />

          {/* Providers */}
          <Route path="/providers" element={<ProviderList />} />
          <Route path="/providers/:id" element={<ProviderDetail />} />
          <Route path="/providers/verification" element={<VerificationQueue />} />

          {/* Operations */}
          <Route path="/operations/live" element={<LiveOperations />} />
          <Route path="/requests" element={<RequestList />} />
          <Route path="/jobs" element={<RequestList />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/towing" element={<RequestList />} />
          <Route path="/not-sure" element={<RequestList />} />

          {/* Finance */}
          <Route path="/finance/payments" element={<Payments />} />
          <Route path="/finance/payouts" element={<Payouts />} />
          <Route path="/finance/refunds" element={<Refunds />} />
          <Route path="/finance/commission" element={<Settings />} />

          {/* Disputes */}
          <Route path="/disputes" element={<DisputeCenter />} />

          {/* Platform */}
          <Route path="/vehicles" element={<CustomerList />} />
          <Route path="/reviews" element={<CustomerList />} />
          <Route path="/notifications" element={<Dashboard />} />
          <Route path="/support" element={<DisputeCenter />} />
          <Route path="/promotions" element={<Settings />} />

          {/* Admin */}
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/audit" element={<AuditLog />} />
          <Route path="/admin-users" element={<AdminUsers />} />
          <Route path="/settings" element={<Settings />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
