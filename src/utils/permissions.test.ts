import { describe, expect, it } from 'vitest';
import { canAccessPath, getDefaultPathForRole, hasPermission } from './permissions';

describe('permissions', () => {
  it('allows platform operators only on the platform operator route', () => {
    expect(canAccessPath('platform_operator', '/operator')).toBe(true);
    expect(canAccessPath('platform_operator', '/orders')).toBe(false);
    expect(canAccessPath('platform_operator', '/tables')).toBe(false);
    expect(canAccessPath('platform_operator', '/accounting')).toBe(false);
    expect(canAccessPath('platform_operator', '/menu')).toBe(false);
  });

  it('routes platform operators to the operator panel by default', () => {
    expect(getDefaultPathForRole('platform_operator')).toBe('/operator');
  });

  it('keeps platform operators out of restaurant write flows', () => {
    expect(hasPermission('platform_operator', 'platform.view')).toBe(true);
    expect(hasPermission('platform_operator', 'platform.retry_webhook')).toBe(true);
    expect(hasPermission('platform_operator', 'restaurant.manage_orders')).toBe(false);
    expect(hasPermission('platform_operator', 'restaurant.manage_menu')).toBe(false);
    expect(hasPermission('platform_operator', 'restaurant.manage_accounting')).toBe(false);
  });

  it('keeps restaurant roles out of the platform panel', () => {
    expect(canAccessPath('restaurant_owner', '/operator')).toBe(false);
    expect(canAccessPath('restaurant_manager', '/operator')).toBe(false);
    expect(canAccessPath('cashier', '/operator')).toBe(false);
    expect(canAccessPath('staff', '/operator')).toBe(false);
    expect(canAccessPath('kitchen', '/operator')).toBe(false);
    expect(canAccessPath('courier', '/operator')).toBe(false);
  });
});
