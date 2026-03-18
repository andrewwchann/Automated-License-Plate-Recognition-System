import { Navigate, Route, Routes } from "react-router-dom";
import { AdminShell } from "../components/AdminShell";
import { isAdminAuthenticated } from "../lib/auth";
import { AccessDeniedPage } from "../pages/AccessDeniedPage";
import { AdminDashboardPage } from "../pages/AdminDashboardPage";
import { LoginPage } from "../pages/LoginPage";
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
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
