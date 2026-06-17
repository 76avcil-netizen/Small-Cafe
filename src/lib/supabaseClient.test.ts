import { describe, expect, it } from 'vitest';
import { getSafeSupabaseErrorDetails, getSupabaseTechnicalErrorDetails } from './supabaseClient';

describe('Supabase error messages', () => {
  it('maps missing schema cache errors to user-facing Turkish copy', () => {
    const message = getSafeSupabaseErrorDetails({
      code: 'PGRST205',
      message: "Could not find the table 'public.consumable_items' in the schema cache",
    });

    expect(message).toContain('Gerekli veritabanı tablosu henüz hazır değil');
    expect(message).not.toContain('PGRST205');
    expect(message).not.toContain('schema cache');
  });

  it('maps common database errors without leaking technical codes', () => {
    expect(getSafeSupabaseErrorDetails({ code: '42501', message: 'permission denied' })).toBe(
      'Bu işlem için yetkiniz yok. Hesap rolünüzü veya restoran bağlantınızı kontrol edin.',
    );
    expect(getSafeSupabaseErrorDetails({ code: '23505', message: 'duplicate key value violates unique constraint' })).toBe(
      'Bu kayıt zaten mevcut. Farklı bir ad veya numara deneyin.',
    );
  });

  it('keeps technical details available for developer logs only', () => {
    expect(getSupabaseTechnicalErrorDetails({ code: '42501', message: 'permission denied', status: 403 })).toBe(
      'permission denied | code: 42501 | status: 403',
    );
  });
});
