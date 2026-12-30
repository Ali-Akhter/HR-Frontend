// src/routes/AppRoutes.tsx
import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuthContext } from "../hooks/AuthContext";
import LoginPage from "../pages/auth/LoginPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import SettingsPage from "../pages/settings/SettingsPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import EmployeeListPage from "../pages/employees/EmployeeListPage";
import EmployeeCreatePage from "../pages/employees/EmployeeCreatePage";
import EmployeeDetailPage from "../pages/employees/EmployeeDetailPage";
import DashboardLayout from "../components/layout/DashboardLayout";
import LoadingSpinner from "../components/common/LoadingSpinner";

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuthContext();
  const location = useLocation();

  if (loading) return <LoadingSpinner label="Checking session..." />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <>{children}</>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Protected */}
      <Route
        path="/"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="settings" element={<SettingsPage />} />

        <Route path="employees" element={<EmployeeListPage />} />
        <Route path="employees/new" element={<EmployeeCreatePage />} />
        <Route path="employees/:id" element={<EmployeeDetailPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}