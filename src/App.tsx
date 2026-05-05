import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "@/components/AdminLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminOverview from "@/pages/admin/AdminOverview";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminJournals from "@/pages/admin/AdminJournals";
import AdminPublishing from "@/pages/admin/AdminPublishing";
import AdminBilling from "@/pages/admin/AdminBilling";
import AdminInstitutions from "@/pages/admin/AdminInstitutions";
import AdminCommunity from "@/pages/admin/AdminCommunity";
import AdminAIUsage from "@/pages/admin/AdminAIUsage";
import AdminNotifications from "@/pages/admin/AdminNotifications";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminAdvisory from "@/pages/admin/AdminAdvisory";
import AdminNetwork from "@/pages/admin/AdminNetwork";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/" element={<Navigate to="/admin" replace />} />

          {/* Protected admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="journals" element={<AdminJournals />} />
            <Route path="publishing" element={<AdminPublishing />} />
            <Route path="billing" element={<AdminBilling />} />
            <Route path="institutions" element={<AdminInstitutions />} />
            <Route path="community" element={<AdminCommunity />} />
            <Route path="ai-usage" element={<AdminAIUsage />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="advisory" element={<AdminAdvisory />} />
            <Route path="network" element={<AdminNetwork />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;