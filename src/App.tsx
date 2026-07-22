import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthGate } from './components/auth/AuthGate';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { AppUpdateNotice } from './components/ui/AppUpdateNotice';
import { Login } from './pages/Login';
import { useAuthStore } from './store/authStore';
import { getDefaultPathForRole, pagePermissions } from './utils/permissions';

const Accounting = lazy(() => import('./pages/Accounting').then((module) => ({ default: module.Accounting })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })));
const Delivery = lazy(() => import('./pages/Delivery').then((module) => ({ default: module.Delivery })));
const Menu = lazy(() => import('./pages/Menu').then((module) => ({ default: module.Menu })));
const Orders = lazy(() => import('./pages/Orders').then((module) => ({ default: module.Orders })));
const Operator = lazy(() => import('./pages/Operator').then((module) => ({ default: module.Operator })));
const Reports = lazy(() => import('./pages/Reports').then((module) => ({ default: module.Reports })));
const Settings = lazy(() => import('./pages/Settings').then((module) => ({ default: module.Settings })));
const Tables = lazy(() => import('./pages/Tables').then((module) => ({ default: module.Tables })));

export default function App() {
  return (
    <AuthGate>
      <AppUpdateNotice />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route
            element={(
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            )}
          >
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={pagePermissions['/dashboard']}><Dashboard /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute allowedRoles={pagePermissions['/orders']}><Orders /></ProtectedRoute>} />
            <Route path="/delivery" element={<ProtectedRoute allowedRoles={pagePermissions['/delivery']}><Delivery /></ProtectedRoute>} />
            <Route path="/tables" element={<ProtectedRoute allowedRoles={pagePermissions['/tables']}><Tables /></ProtectedRoute>} />
            <Route path="/menu" element={<ProtectedRoute allowedRoles={pagePermissions['/menu']}><Menu /></ProtectedRoute>} />
            <Route path="/accounting" element={<ProtectedRoute allowedRoles={pagePermissions['/accounting']}><Accounting /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute allowedRoles={pagePermissions['/reports']}><Reports /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute allowedRoles={pagePermissions['/settings']}><Settings /></ProtectedRoute>} />
            <Route path="/operator" element={<ProtectedRoute allowedRoles={pagePermissions['/operator']}><Operator /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Suspense>
    </AuthGate>
  );
}

function HomeRedirect() {
  const profile = useAuthStore((state) => state.profile);
  return <Navigate to={profile ? getDefaultPathForRole(profile.role) : '/login'} replace />;
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4 text-white">
      <div className="rounded-2xl border border-line bg-card px-5 py-4 text-sm font-semibold shadow-soft">
        Ekran yükleniyor
      </div>
    </div>
  );
}
