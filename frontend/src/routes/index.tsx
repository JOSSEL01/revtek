import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { LandingPage } from '../features/auth/pages/LandingPage';
import { AppLayout } from '../components/layout/AppLayout';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { ClientsPage } from '../features/clients/ClientsPage';
import { StatsPage } from '../features/stats/StatsPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { LogsPage } from '../features/logs/LogsPage';
import { UsersPage } from '../features/users/UsersPage';
import { DevicesPage } from '../features/devices/DevicesPage';
import { ServicesPage } from '../features/services/ServicesPage';
import { CleaningPage } from '../features/services/CleaningPage';
import { UpdatesPage } from '../features/updates/UpdatesPage';
import { CompatibilityPage } from '../features/compatibility/CompatibilityPage';
import { ClientPortalPage } from '../features/portal/ClientPortalPage';
import { useAuthStore } from '../store/authStore';
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = useAuthStore((state) => state.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function StaffRoute({ children }: { children: ReactNode }) {
  const role = useAuthStore((state) => state.user?.role);
  if (role === 'cliente') return <Navigate to="/app/portal" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const role = useAuthStore((state) => state.user?.role);
  if (role === 'cliente') return <Navigate to="/app/portal" replace />;
  if (role !== 'admin') return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

function AppIndexRedirect() {
  const role = useAuthStore((state) => state.user?.role);
  return (
    <Navigate
      to={role === 'cliente' ? '/app/portal' : '/app/dashboard'}
      replace
    />
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AppIndexRedirect /> },
      { path: 'portal', element: <ClientPortalPage /> },
      {
        path: 'dashboard',
        element: (
          <StaffRoute>
            <DashboardPage />
          </StaffRoute>
        ),
      },
      {
        path: 'clientes',
        element: (
          <StaffRoute>
            <ClientsPage />
          </StaffRoute>
        ),
      },
      {
        path: 'equipos',
        element: (
          <StaffRoute>
            <DevicesPage />
          </StaffRoute>
        ),
      },
      {
        path: 'servicios',
        element: (
          <StaffRoute>
            <ServicesPage />
          </StaffRoute>
        ),
      },
      {
        path: 'limpieza',
        element: (
          <StaffRoute>
            <CleaningPage />
          </StaffRoute>
        ),
      },
      {
        path: 'actualizaciones',
        element: (
          <StaffRoute>
            <UpdatesPage />
          </StaffRoute>
        ),
      },
      {
        path: 'compatibilidad',
        element: (
          <StaffRoute>
            <CompatibilityPage />
          </StaffRoute>
        ),
      },
      {
        path: 'estadisticas',
        element: (
          <StaffRoute>
            <StatsPage />
          </StaffRoute>
        ),
      },
      {
        path: 'reportes',
        element: (
          <StaffRoute>
            <ReportsPage />
          </StaffRoute>
        ),
      },
      {
        path: 'logs',
        element: (
          <AdminRoute>
            <LogsPage />
          </AdminRoute>
        ),
      },
      {
        path: 'usuarios',
        element: (
          <AdminRoute>
            <UsersPage />
          </AdminRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
]);