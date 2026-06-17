import type { AppRole } from '../store/authStore';

export type AppPermission =
  | 'platform.view'
  | 'platform.view_restaurants'
  | 'platform.view_connections'
  | 'platform.view_users'
  | 'platform.view_integrations'
  | 'platform.test_integration'
  | 'platform.view_webhooks'
  | 'platform.retry_webhook'
  | 'platform.view_audit_logs'
  | 'platform.view_error_logs'
  | 'platform.view_system_health'
  | 'platform.add_support_note'
  | 'platform.resolve_alert'
  | 'restaurant.view_dashboard'
  | 'restaurant.manage_orders'
  | 'restaurant.manage_delivery'
  | 'restaurant.manage_tables'
  | 'restaurant.manage_menu'
  | 'restaurant.manage_accounting'
  | 'restaurant.view_reports'
  | 'restaurant.manage_settings';

export const rolePermissions: Record<AppRole, AppPermission[]> = {
  super_admin: [
    'platform.view',
    'platform.view_restaurants',
    'platform.view_connections',
    'platform.view_users',
    'platform.view_integrations',
    'platform.test_integration',
    'platform.view_webhooks',
    'platform.retry_webhook',
    'platform.view_audit_logs',
    'platform.view_error_logs',
    'platform.view_system_health',
    'platform.add_support_note',
    'platform.resolve_alert',
  ],
  platform_admin: [
    'platform.view',
    'platform.view_restaurants',
    'platform.view_connections',
    'platform.view_users',
    'platform.view_integrations',
    'platform.test_integration',
    'platform.view_webhooks',
    'platform.retry_webhook',
    'platform.view_audit_logs',
    'platform.view_error_logs',
    'platform.view_system_health',
    'platform.add_support_note',
    'platform.resolve_alert',
  ],
  platform_operator: [
    'platform.view',
    'platform.view_restaurants',
    'platform.view_connections',
    'platform.view_users',
    'platform.view_integrations',
    'platform.test_integration',
    'platform.view_webhooks',
    'platform.retry_webhook',
    'platform.view_audit_logs',
    'platform.view_error_logs',
    'platform.view_system_health',
    'platform.add_support_note',
    'platform.resolve_alert',
  ],
  restaurant_owner: [
    'restaurant.view_dashboard',
    'restaurant.manage_orders',
    'restaurant.manage_delivery',
    'restaurant.manage_tables',
    'restaurant.manage_menu',
    'restaurant.manage_accounting',
    'restaurant.view_reports',
    'restaurant.manage_settings',
  ],
  restaurant_manager: [
    'restaurant.view_dashboard',
    'restaurant.manage_orders',
    'restaurant.manage_delivery',
    'restaurant.manage_tables',
    'restaurant.manage_menu',
    'restaurant.manage_accounting',
    'restaurant.view_reports',
    'restaurant.manage_settings',
  ],
  cashier: ['restaurant.view_dashboard', 'restaurant.manage_orders', 'restaurant.manage_tables'],
  staff: ['restaurant.manage_orders', 'restaurant.manage_tables'],
  kitchen: ['restaurant.manage_orders', 'restaurant.manage_menu'],
  courier: ['restaurant.manage_delivery'],
};

export const pagePermissions: Record<string, AppRole[]> = {
  '/dashboard': ['restaurant_owner', 'restaurant_manager', 'cashier'],
  '/orders': ['restaurant_owner', 'restaurant_manager', 'cashier', 'staff', 'kitchen'],
  '/delivery': ['restaurant_owner', 'restaurant_manager', 'courier'],
  '/tables': ['restaurant_owner', 'restaurant_manager', 'cashier', 'staff'],
  '/menu': ['restaurant_owner', 'restaurant_manager', 'kitchen'],
  '/accounting': ['restaurant_owner', 'restaurant_manager'],
  '/reports': ['restaurant_owner', 'restaurant_manager'],
  '/settings': ['restaurant_owner', 'restaurant_manager'],
  '/operator': ['super_admin', 'platform_admin', 'platform_operator'],
};

export function canAccessPath(role: AppRole, path: string) {
  return (pagePermissions[path] ?? pagePermissions['/dashboard']).includes(role);
}

export function hasPermission(role: AppRole, permission: AppPermission) {
  return rolePermissions[role].includes(permission);
}

export function hasAnyPermission(role: AppRole, permissions: AppPermission[]) {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function isPlatformRole(role: AppRole) {
  return role === 'super_admin' || role === 'platform_admin' || role === 'platform_operator';
}

export function getDefaultPathForRole(role: AppRole) {
  if (isPlatformRole(role)) {
    return '/operator';
  }

  if (role === 'courier') {
    return '/delivery';
  }

  if (role === 'kitchen') {
    return '/orders';
  }

  return '/dashboard';
}
