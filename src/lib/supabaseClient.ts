import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = readEnv('VITE_SUPABASE_URL');
const supabaseAnonKey = readEnv('VITE_SUPABASE_ANON_KEY');
const supabaseKeyType = getSupabaseKeyType(supabaseAnonKey);
const supabaseKeyDotCount = countDots(supabaseAnonKey);
const supabaseConfigError = getSupabaseConfigError(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = supabaseConfigError === null;

export const supabaseDiagnostics = {
  configured: isSupabaseConfigured,
  keyType: supabaseKeyType,
  keyLength: supabaseAnonKey.length,
  dotCount: supabaseKeyDotCount,
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export function getSupabaseClient() {
  if (!supabase) {
    throw new Error(supabaseConfigError ?? 'Supabase is not configured.');
  }

  return supabase;
}

export function getSafeSupabaseErrorDetails(error: unknown) {
  const safeError = error as { message?: unknown; code?: unknown; status?: unknown };
  const message = typeof safeError.message === 'string' ? safeError.message : '';
  const code = typeof safeError.code === 'string' ? safeError.code : '';
  const status = typeof safeError.status === 'number' || typeof safeError.status === 'string' ? String(safeError.status) : '';

  if (code === 'PGRST205' || message.includes('schema cache') || message.includes('Could not find the table')) {
    return 'Gerekli veritabanı tablosu henüz hazır değil. Lütfen kurulum dosyalarını Supabase SQL Editor içinde çalıştırın ve sayfayı yenileyin.';
  }

  if (code === '42501' || message.toLocaleLowerCase('tr-TR').includes('permission denied')) {
    return 'Bu işlem için yetkiniz yok. Hesap rolünüzü veya restoran bağlantınızı kontrol edin.';
  }

  if (code === '23505' || message.includes('duplicate key')) {
    return 'Bu kayıt zaten mevcut. Farklı bir ad veya numara deneyin.';
  }

  if (code === '23503' || message.includes('foreign key')) {
    return 'Bu kayıt bağlı olduğu veri bulunamadığı için kaydedilemedi. Sayfayı yenileyip tekrar deneyin.';
  }

  if (code === '23502' || message.includes('null value')) {
    return 'Zorunlu bir bilgi eksik. Formdaki gerekli alanları kontrol edin.';
  }

  if (code === '22P02' || message.includes('invalid input syntax')) {
    return 'Girilen bilgilerden biri geçersiz görünüyor. Lütfen formu kontrol edin.';
  }

  if (code === 'PGRST116') {
    return 'Aradığınız kayıt bulunamadı veya erişim izniniz yok.';
  }

  if (status === '401' || message.toLocaleLowerCase('tr-TR').includes('jwt')) {
    return 'Oturumunuz doğrulanamadı. Lütfen yeniden giriş yapın.';
  }

  if (status === '404') {
    return 'İstenen kayıt veya servis bulunamadı. Sayfayı yenileyip tekrar deneyin.';
  }

  if (status === '409') {
    return 'Bu işlem mevcut verilerle çakışıyor. Sayfayı yenileyip tekrar deneyin.';
  }

  if (status === '500' || status === '503') {
    return 'Sunucu şu anda isteği tamamlayamadı. Biraz sonra tekrar deneyin.';
  }

  if (message === 'Failed to fetch' || message.toLocaleLowerCase('tr-TR').includes('network')) {
    return 'Bağlantı kurulamadı. İnternet bağlantınızı veya Supabase erişimini kontrol edin.';
  }

  return message || 'Beklenmeyen bir veri hatası oluştu. Lütfen tekrar deneyin.';
}

export function getSupabaseTechnicalErrorDetails(error: unknown) {
  const safeError = error as { message?: unknown; code?: unknown; status?: unknown };
  const parts = [
    typeof safeError.message === 'string' ? safeError.message : 'Bilinmeyen Supabase hatası',
    typeof safeError.code === 'string' ? `code: ${safeError.code}` : null,
    typeof safeError.status === 'number' || typeof safeError.status === 'string' ? `status: ${safeError.status}` : null,
  ].filter(Boolean);

  return parts.join(' | ');
}

function readEnv(key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY') {
  const value = import.meta.env[key];
  return normalizeViteEnvValue(value);
}

function normalizeViteEnvValue(value: unknown) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().replace(/^["']|["']$/g, '').trim();
}

function getSupabaseConfigError(url: string, anonKey: string) {
  if (!url) {
    return 'Missing VITE_SUPABASE_URL. Set it in .env.local and restart the Vite dev server.';
  }

  if (!anonKey) {
    return 'Missing VITE_SUPABASE_ANON_KEY. Set it in .env.local and restart the Vite dev server.';
  }

  if (!isSupabaseUrl(url)) {
    return 'Invalid VITE_SUPABASE_URL. Use the Project URL from Supabase Project Settings > API.';
  }

  if (anonKey.startsWith('sb_secret_')) {
    return 'Invalid Supabase frontend key. Secret or service_role keys must never be used in the browser.';
  }

  if (supabaseKeyType === 'unknown') {
    return 'Invalid VITE_SUPABASE_ANON_KEY. Use the anon public key for this Supabase project.';
  }

  return null;
}

function isSupabaseUrl(url: string) {
  return url.startsWith('https://') && url.includes('.supabase.co');
}

function getSupabaseKeyType(key: string) {
  if (key.startsWith('sb_publishable_')) {
    return 'publishable';
  }

  if (countDots(key) === 2) {
    return 'legacy-jwt';
  }

  return 'unknown';
}

function countDots(value: string) {
  return (value.match(/\./g) ?? []).length;
}
