# Platform Operator Panel Roadmap

Son guncelleme: 2026-06-08 00:00 +03

## Tamamlananlar

- `platform_operator` rolu eklendi.
- RBAC rol listesi `super_admin`, `platform_admin`, `platform_operator`, `restaurant_owner`, `restaurant_manager`, `cashier`, `staff`, `kitchen`, `courier` olarak netlestirildi.
- Platform operator kullanicilar icin `/operator` rotasi ve sidebar menusu eklendi.
- Platform operator rolunde restoran operasyon verilerinin otomatik yuklenmesi engellendi.
- Platform operator paneli demo iskeleti olusturuldu.
- Platform operator paneli Supabase verisine baglandi:
  - `restaurants`
  - `profiles`
  - `integration_accounts`
  - `integration_events`
- Supabase tarafinda platform_operator rol checkleri, entegrasyon tablolari ve RLS politikalari hazirlandi.
- Login ekranina Platform operator demo girisi eklendi.
- Otomatik doldurulan email/sifre alanlari icin form submit davranisi duzeltildi.
- Platform operator panelinde risk sinyalleri ve platform audit log gorunumu eklendi.
- Supabase `operator_audit_logs` verisi panelden okunur hale getirildi; demo fallback verisi hazirlandi.
- Platform operator paneline destek notu, sistem sagligi, entegrasyon test ve webhook retry aksiyonlari eklendi.
- Hassas metinler icin API key, webhook secret, token, database URL, telefon/adres maskeleme yardimcisi eklendi.

## Siradaki Asamalar

1. Platform Operator Paneli: Kullanici baglama
   - Supabase Auth kullanicisi olusturulduktan sonra profile kaydi baglama.
   - Restoran, ad soyad ve rol secimi.
   - Personel ayrildiginda pasiflestirme veya rol/restoran degistirme akisi.

2. Platform Operator Paneli: Entegrasyon hesabi yonetimi
   - Provider secimi: Yemeksepeti, Feedme, Getir, Trendyol Yemek, Wolt vb.
   - Durum secimi: pending, connected, error, disabled.
   - Credential ve webhook secret bilgilerini frontend'e acmadan referans olarak tutma.

3. Webhook olay merkezi
   - Gelen bildirimleri listeleme.
   - Hata/uyari durumlarini filtreleme.
   - Bildirimi siparise donusturme akisi icin hazirlik.

4. Platform audit log
   - Restoran, kullanici ve entegrasyon degisikliklerini kaydetme.
   - Kim, ne zaman, hangi kaydi degistirdi bilgisini saklama.
   - Panelde risk seviyesi ve son islem izi olarak gosterme. (tamamlandi)

## Guvenlik Notlari

- API key, service role key veya platform credential bilgileri frontend'e yazilmayacak.
- Platform operator paneli sadece platform rollerine acik kalacak.
- Restoran kullanicilari platform operator rotalarini ve entegrasyon credential referanslarini gormeyecek.
- Supabase RLS politikalari her yeni tablo icin tekrar kontrol edilecek.

## Bir Sonraki Onerilen Adim

Platform Operator Paneli v1 icin Supabase Auth kullanicilarini restoran profillerine kolay baglayan yonlendirmeli akisi tamamlamak.
