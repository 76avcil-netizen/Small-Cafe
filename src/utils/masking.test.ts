import { describe, expect, it } from 'vitest';
import { maskNullableText, maskSensitiveText } from './masking';

describe('masking', () => {
  it('masks platform secrets and tokens', () => {
    const text = [
      'api_key=abc123',
      'webhook_secret: whsec_123',
      'access_token=tok_live',
      'refresh_token=refresh_live',
      'database_url=postgresql://user:pass@example.supabase.co/db',
      'sb_secret_realkey',
    ].join(' ');

    const masked = maskSensitiveText(text);

    expect(masked).not.toContain('abc123');
    expect(masked).not.toContain('whsec_123');
    expect(masked).not.toContain('tok_live');
    expect(masked).not.toContain('refresh_live');
    expect(masked).not.toContain('user:pass@example');
    expect(masked).not.toContain('sb_secret_realkey');
  });

  it('masks customer contact details', () => {
    const masked = maskSensitiveText('customer_phone=05551234567 customer_address=Merkez Mah. No:12');

    expect(masked).not.toContain('05551234567');
    expect(masked).not.toContain('Merkez Mah. No:12');
    expect(masked).toContain('customer_phone=••••••');
    expect(masked).toContain('customer_address=••••••');
  });

  it('returns undefined for empty nullable values', () => {
    expect(maskNullableText('')).toBeUndefined();
  });
});
