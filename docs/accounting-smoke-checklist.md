# Accounting Smoke Checklist

Son guncelleme: 2026-06-08

## Sarf Stok Takibi

Supabase tarafinda `public.consumable_items` eksikse once `supabase/add_consumable_items_table.sql` dosyasini Supabase SQL Editor icinde calistir.

Kontrol adimlari:

- Muhasebe sayfasi acildiginda teknik `PGRST205` veya `schema cache` mesaji kullaniciya gorunmemeli.
- Sarf Stok Takibi bolumu Supabase verisi varsa canli kayitlari, hata varsa anlasilir Turkce uyariyi gostermeli.
- `Sarf ekle` ile ad, kategori, miktar, birim, alım tarihi ve kullanim tipi girilerek kayit olusturulmali.
- Ikram tipindeki sarf, yeni siparis modalinda `Ikram ekle` bolumunde gorunmeli.
- Ikram siparise eklendiginde tutara yansimamali ve stok miktari dusmeli.
- `npm test` icinde `consumablesService smoke checks` testleri basarili olmali.
