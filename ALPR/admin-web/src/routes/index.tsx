import { Navigate, Route, Routes } from "react-router-dom";
import { AdminShell } from "../components/AdminShell";
import { isAdminAuthenticated } from "../lib/auth";
import { AccessDeniedPage } from "../pages/AccessDeniedPage";
import { AdminDashboardPage } from "../pages/AdminDashboardPage";
import { AuditLogPage } from "../pages/AuditLogPage";
import { EnforcementRecordsPage } from "../pages/EnforcementRecordsPage";
import { ExportsPage } from "../pages/ExportsPage";
import { JurisdictionConstraintsPage } from "../pages/JurisdictionConstraintsPage";
import { JurisdictionFormatRulesPage } from "../pages/JurisdictionFormatRulesPage";
import { LoginPage } from "../pages/LoginPage";
import { RegistryRecordsPage } from "../pages/RegistryRecordsPage";
import { RegistryUploadPage } from "../pages/RegistryUploadPage";
import { RegistryUploadReviewPage } from "../pages/RegistryUploadReviewPage";
import { RegistryVersionHistoryPage } from "../pages/RegistryVersionHistoryPage";
import { UserManagementPage } from "../pages/UserManagementPage";
import { ProtectedRoute } from "./ProtectedRoute";

function RootRedirect() {
  return <Navigate to={isAdminAuthenticated() ? "/admin" : "/login"} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/not-authorized" element={<AccessDeniedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminShell />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/registry/uploads" element={<RegistryUploadPage />} />
          <Route
            path="/registry/uploads/:uploadId/review"
            element={<RegistryUploadReviewPage />}
          />
          <Route path="/registry/records" element={<RegistryRecordsPage />} />
          <Route
            path="/jurisdictions/constraints"
            element={<JurisdictionConstraintsPage />}
          />
          <Route
            path="/jurisdictions/format-rules"
            element={<JurisdictionFormatRulesPage />}
          />
          <Route path="/users" element={<UserManagementPage />} />
          <Route path="/enforcement/records" element={<EnforcementRecordsPage />} />
          <Route path="/audit/logs" element={<AuditLogPage />} />
          <Route path="/registry/versions" element={<RegistryVersionHistoryPage />} />
          <Route path="/exports" element={<ExportsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
