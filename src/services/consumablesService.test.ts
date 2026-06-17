import { describe, expect, it } from 'vitest';
import { getConsumableErrorMessage } from './consumablesService';

describe('consumablesService smoke checks', () => {
  it('shows a user-facing Turkish message when the consumable_items table is missing', () => {
    const message = getConsumableErrorMessage(
      {
        code: 'PGRST205',
        message: "Could not find the table 'public.consumable_items' in the schema cache",
      },
      'list',
    );

    expect(message).toContain('Sarf stok tablosu Supabase veritabanında bulunamadı');
    expect(message).toContain('supabase/add_consumable_items_table.sql');
    expect(message).not.toContain('PGRST205');
    expect(message).not.toContain('schema cache');
  });

  it('keeps normal consumable errors understandable for the accounting page', () => {
    const message = getConsumableErrorMessage({ message: 'permission denied', code: '42501' }, 'update');

    expect(message).toContain('Sarf kaydı güncellenemedi.');
    expect(message).toContain('Bu işlem için yetkiniz yok');
    expect(message).not.toContain('code: 42501');
  });
});
