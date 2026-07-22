import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { getSafeSupabaseErrorDetails, isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { getCurrentProfile } from '../services/profilesService';

export type AppRole =
  | 'super_admin'
  | 'platform_admin'
  | 'platform_operator'
  | 'restaurant_owner'
  | 'restaurant_manager'
  | 'cashier'
  | 'staff'
  | 'kitchen'
  | 'courier';
export type AuthMode = 'supabase' | 'demo';

export interface AuthProfile {
  id: string;
  email: string;
  fullName: string;
  role: AppRole;
  restaurantId?: string | null;
}

interface AuthState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  session: Session | null;
  user: User | null;
  profile: AuthProfile | null;
  mode: AuthMode;
  initializeAuth: () => Promise<void>;
  signIn: (email: string, password: string, expectedRoleForTest?: AppRole) => Promise<void>;
  signInDemo: (role?: AppRole) => void;
  signOut: () => Promise<void>;
}

const demoSessionKey = 'restoyonet-demo-auth';

const demoProfiles: Record<AppRole, AuthProfile> = {
  super_admin: {
    id: 'demo-super-admin',
    email: 'superadmin@restoyonet.local',
    fullName: 'Super Admin',
    role: 'super_admin',
    restaurantId: null,
  },
  platform_admin: {
    id: 'demo-platform-admin',
    email: 'platformadmin@restoyonet.local',
    fullName: 'Platform Yöneticisi',
    role: 'platform_admin',
    restaurantId: null,
  },
  platform_operator: {
    id: 'demo-platform-operator',
    email: 'platform@restoyonet.local',
    fullName: 'Platform Operatörü',
    role: 'platform_operator',
    restaurantId: null,
  },
  restaurant_owner: {
    id: 'demo-owner',
    email: 'yonetici@restoyonet.local',
    fullName: 'Yönetici Hesabı',
    role: 'restaurant_owner',
    restaurantId: 'demo-restaurant',
  },
  restaurant_manager: {
    id: 'demo-admin',
    email: 'admin@restoyonet.local',
    fullName: 'Restoran Yöneticisi',
    role: 'restaurant_manager',
    restaurantId: 'demo-restaurant',
  },
  cashier: {
    id: 'demo-cashier',
    email: 'kasa@restoyonet.local',
    fullName: 'Kasa Kullanıcısı',
    role: 'cashier',
    restaurantId: 'demo-restaurant',
  },
  staff: {
    id: 'demo-staff',
    email: 'personel@restoyonet.local',
    fullName: 'Servis Personeli',
    role: 'staff',
    restaurantId: 'demo-restaurant',
  },
  kitchen: {
    id: 'demo-kitchen',
    email: 'mutfak@restoyonet.local',
    fullName: 'Mutfak Kullanıcısı',
    role: 'kitchen',
    restaurantId: 'demo-restaurant',
  },
  courier: {
    id: 'demo-courier',
    email: 'kurye@restoyonet.local',
    fullName: 'Kurye Kullanıcısı',
    role: 'courier',
    restaurantId: 'demo-restaurant',
  },
};

export const roleLabels: Record<AppRole, string> = {
  super_admin: 'Super Admin',
  platform_admin: 'Platform Yöneticisi',
  platform_operator: 'Platform Operatörü',
  restaurant_owner: 'İşletme Sahibi',
  restaurant_manager: 'Restoran Yöneticisi',
  cashier: 'Kasiyer',
  staff: 'Personel',
  kitchen: 'Mutfak',
  courier: 'Kurye',
};

export const useAuthStore = create<AuthState>((set, get) => ({
  isInitialized: false,
  isLoading: false,
  error: null,
  session: null,
  user: null,
  profile: null,
  mode: isSupabaseConfigured ? 'supabase' : 'demo',
  initializeAuth: async () => {
    if (get().isInitialized || get().isLoading) {
      return;
    }

    set({ isLoading: true, error: null });

    if (!isSupabaseConfigured || !supabase) {
      const storedDemoAuth = getStoredDemoAuth();
      set({
        ...storedDemoAuth,
        isInitialized: true,
        isLoading: false,
        mode: 'demo',
      });
      return;
    }

    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        throw error;
      }

      if (data.session?.user) {
        const profile = await loadProfile(data.session.user);
        set({ session: data.session, user: data.session.user, profile, mode: 'supabase' });
      } else {
        const storedDemoAuth = getStoredDemoAuth();
        set({
          ...storedDemoAuth,
          mode: storedDemoAuth.profile ? 'demo' : 'supabase',
        });
      }

      supabase.auth.onAuthStateChange((_event, session) => {
        setTimeout(async () => {
          if (!session?.user) {
            const storedDemoAuth = getStoredDemoAuth();
            set({
              ...storedDemoAuth,
              mode: storedDemoAuth.profile ? 'demo' : 'supabase',
            });
            return;
          }

          const profile = await loadProfile(session.user);
          set({ session, user: session.user, profile, mode: 'supabase' });
        }, 0);
      });

      set({ isInitialized: true, isLoading: false });
    } catch (error) {
      const storedDemoAuth = getStoredDemoAuth();
      set({
        ...storedDemoAuth,
        error: `Supabase oturumu alınamadı, demo giriş kullanılabilir: ${getSafeSupabaseErrorDetails(error)}`,
        isInitialized: true,
        isLoading: false,
        mode: 'demo',
      });
    }
  },
  signIn: async (email, password, expectedRoleForTest) => {
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password) {
      set({ error: 'Email ve şifre zorunludur.', isLoading: false, session: null, user: null, profile: null });
      return;
    }

    window.localStorage.removeItem(demoSessionKey);
    set({ isLoading: true, error: null, session: null, user: null, profile: null, mode: isSupabaseConfigured ? 'supabase' : 'demo' });

    if (!isSupabaseConfigured || !supabase) {
      setDemoAuth('restaurant_owner', set);
      return;
    }

    try {
      await supabase.auth.signOut();

      const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) {
        throw error;
      }

      const user = data.user ?? data.session?.user ?? null;
      const profile = user ? await loadProfile(user) : null;
      if (profile && expectedRoleForTest && profile.role !== expectedRoleForTest) {
        await supabase.auth.signOut();
        set({
          error: `Bu e-mail mevcut profilde ${roleLabels[profile.role]} rolüne bağlı. ${roleLabels[expectedRoleForTest]} testi için ayrı bir test kullanıcısı kullanın.`,
          isLoading: false,
          session: null,
          user: null,
          profile: null,
          mode: 'supabase',
        });
        return;
      }

      set({ session: data.session, user, profile, mode: 'supabase', isLoading: false });
    } catch (error) {
      set({
        error: `Giriş yapılamadı: ${getSafeSupabaseErrorDetails(error)}`,
        isLoading: false,
        session: null,
        user: null,
        profile: null,
        mode: 'supabase',
      });
    }
  },
  signInDemo: (role = 'restaurant_owner') => {
    setDemoAuth(role, set);
  },
  signOut: async () => {
    set({ isLoading: true, error: null });
    window.localStorage.removeItem(demoSessionKey);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        set({ error: `Çıkış yapılamadı: ${getSafeSupabaseErrorDetails(error)}`, isLoading: false });
        return;
      }
    }

    set({ session: null, user: null, profile: null, isLoading: false, mode: isSupabaseConfigured ? 'supabase' : 'demo' });
  },
}));

async function loadProfile(user: User): Promise<AuthProfile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    throw new Error('Bu kullanıcı için profil bağlantısı bulunamadı. Supabase profiles kaydını kontrol edin.');
  }

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: profile.full_name ?? user.email ?? 'Kullanıcı',
    role: normalizeRole(profile.role),
    restaurantId: profile.restaurant_id,
  };
}

function setDemoAuth(role: AppRole, set: (state: Partial<AuthState>) => void) {
  const profile = demoProfiles[role];
  window.localStorage.setItem(demoSessionKey, role);
  set({
    session: null,
    user: null,
    profile,
    mode: 'demo',
    error: null,
    isInitialized: true,
    isLoading: false,
  });
}

function getStoredDemoAuth() {
  const storedRole = window.localStorage.getItem(demoSessionKey);
  if (storedRole === 'owner') {
    window.localStorage.setItem(demoSessionKey, 'restaurant_owner');
    return { session: null, user: null, profile: demoProfiles.restaurant_owner };
  }

  if (storedRole === 'admin') {
    window.localStorage.setItem(demoSessionKey, 'restaurant_manager');
    return { session: null, user: null, profile: demoProfiles.restaurant_manager };
  }

  if (storedRole === 'operator') {
    window.localStorage.setItem(demoSessionKey, 'platform_operator');
    return { session: null, user: null, profile: demoProfiles.platform_operator };
  }

  if (!isRole(storedRole)) {
    return { session: null, user: null, profile: null };
  }

  return { session: null, user: null, profile: demoProfiles[storedRole] };
}

function normalizeRole(role: unknown): AppRole {
  if (role === 'owner') {
    return 'restaurant_owner';
  }

  if (role === 'admin') {
    return 'restaurant_manager';
  }

  if (role === 'operator') {
    return 'platform_operator';
  }

  if (!isRole(role)) {
    throw new Error('Bu kullanıcı profiline bağlı rol geçersiz. Supabase profiles.role değerini kontrol edin.');
  }

  return role;
}

function isRole(value: unknown): value is AppRole {
  return (
    value === 'super_admin' ||
    value === 'platform_admin' ||
    value === 'platform_operator' ||
    value === 'restaurant_owner' ||
    value === 'restaurant_manager' ||
    value === 'cashier' ||
    value === 'staff' ||
    value === 'kitchen' ||
    value === 'courier'
  );
}
