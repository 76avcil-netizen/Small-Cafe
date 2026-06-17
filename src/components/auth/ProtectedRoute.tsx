import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { roleLabels, useAuthStore, type AppRole } from '../../store/authStore';
import { isPlatformRole } from '../../utils/permissions';
import { UnauthorizedPanel } from './UnauthorizedPanel';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: AppRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const profile = useAuthStore((state) => state.profile);
  const location = useLocation();

  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    const message = isPlatformRole(profile.role) || location.pathname.startsWith('/operator')
      ? 'Bu işlem için platform yetkiniz yok.'
      : 'Bu ekran yalnızca yetkili kullanıcılar tarafından görüntülenebilir. Farklı bir kullanıcıyla giriş yapabilirsiniz.';

    return <UnauthorizedPanel message={message === 'Bu işlem için platform yetkiniz yok.' ? message : `${roleLabels[profile.role]}: ${message}`} />;
  }

  return children;
}
