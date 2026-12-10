import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { AccountPage } from "@/pages/AccountPage";
import { AnnouncementsPage } from "@/pages/AnnouncementsPage";
import { CertificatesPage } from "@/pages/CertificatesPage";
import { CompaniesPage } from "@/pages/CompaniesPage";
import { CompanyFormPage } from "@/pages/CompanyFormPage";
import { CompanyPreviewPage } from "@/pages/CompanyPreviewPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { EventsPage } from "@/pages/EventsPage";
import { LoginPage } from "@/pages/LoginPage";
import { MonitoringPage } from "@/pages/MonitoringPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PackagesPage } from "@/pages/PackagesPage";
import { PaymentsPage } from "@/pages/PaymentsPage";
import { QuestionnairesPage } from "@/pages/QuestionnairesPage";
import { TicketsPage } from "@/pages/TicketsPage";
import { UsersPage } from "@/pages/UsersPage";
import { WebsitePage } from "@/pages/WebsitePage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="companies" element={<CompaniesPage />} />
              <Route path="companies/new" element={<CompanyFormPage />} />
              <Route path="companies/:id/preview" element={<CompanyPreviewPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="packages" element={<PackagesPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="tickets" element={<TicketsPage />} />
              <Route path="monitoring" element={<MonitoringPage />} />
              <Route path="events" element={<EventsPage />} />
              <Route path="questionnaires" element={<QuestionnairesPage />} />
              <Route path="certificates" element={<CertificatesPage />} />
              <Route path="announcements" element={<AnnouncementsPage />} />
              <Route path="website" element={<WebsitePage />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
