# Platform Operator Role

Son guncelleme: 2026-06-08

## Rol Degeri

Supabase `profiles.role` degeri:

```text
platform_operator
```

Gorunen etiket:

```text
Platform Operatörü
```

Teknik rota simdilik ayni kalir:

```text
/operator
```

## Ne Degildir?

`platform_operator` restoran personeli degildir.

Bu rol su operasyonlari yapmaz:

- Siparis alma veya siparis durumu guncelleme
- Masa yonetimi
- Paket servis teslimat akisi
- Kasa/tahsilat
- Restoran muhasebesi
- Restoran adina menu veya fiyat yonetimi

## Gorevleri

`platform_operator` platform ve sistem operasyonu icindir.

Temel gorevleri:

- Restoran hesaplarini izlemek
- Supabase profil/restoran baglantilarini kontrol etmek
- Entegrasyon hesap durumlarini takip etmek
- Entegrasyon test baglantisi calistirmak
- Webhook ve dis kanal olaylarini incelemek
- Basarisiz webhook olaylarini retry kuyruguna almak
- Risk sinyallerini gormek
- Uyarilari incelemede veya cozuldu olarak isaretlemek
- Platform islem izlerini ve audit loglari takip etmek
- Hata loglarini ve sistem sagligini izlemek
- Destek, kurulum ve entegrasyon sorunlarini tespit etmek
- Destek notu eklemek

## Yetki Modeli

- `super_admin`, `platform_admin` ve `platform_operator` platform katmani rolleridir.
- `platform_operator` sadece `/operator` ekranina erisir.
- Restoran ic operasyon sayfalarina erisemez.
- `restaurant_id` alaninin null kalmasi beklenir.
- RLS kontrolleri platform okuma/goruntuleme islemleri icin platform rollerini kabul eder.
- Restoran silme, ticari veri degistirme, siparis/menu/muhasebe islemleri, rol degistirme, webhook endpoint degistirme ve global ayar degistirme `platform_operator` icin kapali tutulur.
- API key, webhook secret, database URL, access token, refresh token ve musteri telefonu/adresi gibi hassas bilgiler maskelenir.

## Supabase Email Baglama

1. Supabase Dashboard > Authentication > Users icinde kullaniciyi olustur.
2. `supabase/link_user_profile.sql` dosyasini ac.
3. Degerleri guncelle:

```sql
profile_email := 'platform@example.com';
profile_full_name := 'Platform Destek';
profile_role := 'platform_operator';
profile_restaurant_slug := null;
```

4. SQL Editor icinde calistir.

Eski `operator` degeri girilirse `link_user_profile.sql` bunu otomatik `platform_operator` olarak normalize eder.

## Gecis SQL'i

Canli projede eski `operator` profilleri varsa:

```text
supabase/rename_operator_to_platform_operator.sql
```

dosyasini Supabase SQL Editor icinde bir kez calistir.
