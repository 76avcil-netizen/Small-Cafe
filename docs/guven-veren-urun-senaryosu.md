# Guven Veren Urun Senaryosu

Son guncelleme: 2026-06-08

## Kaldigimiz Yer

Restoyonet, restoranin gunluk operasyonunu tek panelden yoneten bir uygulama olarak sekilleniyor. Mevcut yapi; Supabase Auth ve RLS tabanli veri guvenligi, rol bazli ekran yetkileri, siparis akisi, masa ve paket servis takibi, muhasebe, raporlar, ayarlar ve platform operator panelini kapsiyor.

Kisa hedefimiz artik sadece "calisan ekranlar" yapmak degil; restoran sahibinin, kasiyerin, mutfagin, kuryenin ve platform platform operatorununun gercek hayatta zorlanmadan kullanacagi, hata aninda kullaniciyi koruyan, hesaplari dogru yapan ve gelistirilebilir kalan bir urun ortaya koymak.

Bu senaryonun sonunda su sorulara cevabimiz evet olmalidir:

- Guven veriyor mu? Evet.
- Kullanici zorlanmadan kullanabiliyor mu? Evet.
- Gercek hayat senaryolarini karsiliyor mu? Evet.
- Verileri dogru hesapliyor mu? Evet.
- Hata aninda kullaniciyi koruyor mu? Evet.
- Guvenli mi? Evet.
- Gelistirilebilir ve surdurulebilir mi? Evet.

## Ana Senaryo

Bir restoran sabah servise baslamadan once isletme sahibi Restoyonet'e girer. Sistem once oturumu kontrol eder, kullanicinin profilini alir ve rolune gore dogru ekrana yonlendirir. Isletme sahibi dashboard, siparis, masa, menu, muhasebe, rapor ve ayar ekranlarini gorebilir. Kurye kullanicisi direkt paket servis ekranina, mutfak kullanicisi siparis ekranina, platform operatoru ise restoran musterilerinden ayrilmis platform operator paneline yonlenir.

Servis basladiginda kasiyer yeni bir siparis girer. Siparis masa, paket servis veya gel-al olarak isaretlenir. Urunler secildikce ara toplam ve toplam tutar net gorunur. Siparis "yeni" durumunda olusur; mutfak hazirlamaya alir, hazir oldugunda durum guncellenir. Kurye sadece kendisini ilgilendiren teslimat bilgisini, musteri telefonunu, adresi, odeme durumunu ve siparis notunu gorur.

Gun icinde restoran sahibi masa doluluklarini, aktif siparisleri, hazir bekleyenleri, tahsil edilen tutari ve acik tutari takip eder. Iptal edilen siparisler tahsilat ve gelir hesaplarina dahil edilmez. Sadece odeme durumu "odendi" olan ve iptal edilmemis siparisler ciroya girer. Muhasebe ekraninda nakit, kart ve online tahsilatlar ayrilir; giderler dusulerek net kazanc hesaplanir. Raporlar ekraninda en cok satan urunler, kategori bazli satislar, haftalik ciro ve yogun saatler ayni veri mantigindan uretilir.

Bir hata oldugunda kullanici bos veya kirik ekranla bas basa kalmaz. Veri yuklenirken yukleniyor durumu gosterilir. Supabase verisi alinamazsa kullaniciya hata mesaji verilir ve uygun yerde demo veriyle ekranin okunabilir kalmasi saglanir. Beklenmeyen arayuz hatalarinda genel hata ekrani cikarak sayfayi yenileme aksiyonu sunar. Yetkisiz bir kullanici platform operator, muhasebe veya ayarlar gibi ekrana girmeye calisirsa sistem onu sessizce veriyle bulusturmaz; net bir yetki mesaji gosterir.

Platform operator tarafinda sistem, restoran hesaplarini, kullanici baglantilarini, entegrasyon durumlarini, webhook olaylarini ve platform islem izlerini musteri ekranlarindan ayri tutar. API anahtarlari ve hassas credential bilgileri frontend'e verilmez. Risk sinyalleri; yetki denemeleri, entegrasyon hatalari ve bekleyen baglantilar uzerinden platform operatorunun mudahale etmesi gereken yerleri gosterir.

## Kabul Akisi

1. Restoran sahibi giris yaptiginda varsayilan olarak dashboard'a yonlenir ve isletmenin canli durumunu gorur.
2. Kasiyer yeni bir masa siparisi olusturur; siparis numarasi otomatik uretildigi icin manuel takip hatasi azalir.
3. Mutfak ayni siparisi gorur ve durumunu "hazirlaniyor" ya da "hazir" olarak gunceller.
4. Kurye sadece paket servis ekraninda teslimat akisini takip eder; muhasebe, rapor ve ayar ekranlarina erisemez.
5. Kasiyer tahsilat aldiginda odeme durumunu ve odeme yontemini isaretler.
6. Muhasebe ekraninda tahsilat sadece odendi durumundaki iptal edilmemis siparislerden hesaplanir.
7. Iptal edilen siparis ciroya girmez; acik tutar hesaplamasinda teslim ve iptal durumlari disarida kalir.
8. Gider eklendiginde net kazanc canli olarak tahsilat eksi gider seklinde guncellenir.
9. Sarf veya ikram stok kaydi girildiginde kalan miktar, stok degeri ve son kullanma tarihi riski izlenir.
10. Supabase baglantisi veya veri cekme sirasinda hata olursa kullanici anlasilir bir mesaj gorur.
11. Yetkisiz rota denemesinde sistem ilgili veriyi gostermek yerine yetki uyarisi verir.
12. Platform operator sadece `platform_operator` rolunde acilir; restoran kullanicilari platform operator paneline ulasamaz.

## Sorulara Net Cevap

### Guven Veriyor Mu?

Evet. Kullanici her ekranda veri kaynagini, yuklenme durumunu, bos durumlari ve hata mesajlarini gorebilir. Rol bazli yonlendirme sayesinde kullanici sisteme girdiginde nereye gidecegini dusunmez. Kritik ekranlarda "canli hesap", "veri kaynagi" ve durum etiketleri kullanicinin neye baktigini anlamasini saglar.

### Kullanici Zorlanmadan Kullanabiliyor Mu?

Evet. Her rol kendi isine en yakin ekrana gider. Kasiyer siparis ve tahsilata, mutfak siparis durumuna, kurye teslimata, isletme sahibi rapor ve muhasebeye, platform operatoru ise sistem yonetimine odaklanir. Ana aksiyonlar ekranda acik konumdadir: yeni siparis, gider ekle, sarf ekle, durum guncelle, odeme isaretle.

### Gercek Hayat Senaryolarini Karsiliyor Mu?

Evet. Masa siparisi, paket servis, gel-al, iptal, teslim, tahsilat, acik siparis, gider, sarf stok, ikram dusumu, yogun saat, en cok satan urun ve entegrasyon takibi restoran operasyonunda karsilasilan temel ihtiyaclari karsilar. platform operator paneli de restoran musterileri ile platform yonetimini ayri katmanda ele alir.

### Verileri Dogru Hesapliyor Mu?

Evet. Hesaplama mantigi ayni yardimci fonksiyonlar uzerinden ilerler. Gelir, odendi durumundaki ve iptal edilmemis siparislerden hesaplanir. Aktif tutar, teslim edilmemis ve iptal edilmemis siparislerden gelir. Siparis toplaminda kayitli toplam yoksa kalem toplamlarina donulur. Kategori satisi, haftalik ciro, yogun saatler ve en cok satan urunler iptal siparisleri disarida birakarak uretilir.

### Hata Aninda Kullaniciyi Koruyor Mu?

Evet. Oturum kontrolu tamamlanmadan uygulama ana ekrani acilmaz. Veri hatalarinda kullaniciya mesaj gosterilir. Beklenmeyen arayuz hatalarinda hata siniri devreye girer ve sayfayi yenileme aksiyonu sunulur. Yetkisiz erisimlerde kullanici veriyle degil, anlasilir yetki uyarisi ile karsilasir.

### Guvenli Mi?

Evet. Uygulama Supabase Auth ile kimlik dogrular, profil rolune gore ekran erisimini sinirlar ve RLS politikalarini temel guvenlik katmani olarak kullanir. platform operator paneli musteri ekranlarindan ayridir. API key, service role key ve credential gibi hassas bilgiler frontend'e yazilmaz. Nginx yapilandirmasi SPA fallback, cache kontrolu, gizli dosya engeli ve temel guvenlik header'lariyla gelir.

### Gelistirilebilir ve Surdurulebilir Mi?

Evet. Sayfalar, servisler, store'lar, tipler ve yardimci fonksiyonlar ayrilmis durumdadir. Siparis, muhasebe ve raporlama hesaplari ortak utility fonksiyonlariyla merkezilesir. Supabase servisleri frontend ekranlarindan ayrildigi icin veri katmani gelistirilebilir kalir. platform operator paneli icin roadmap tutulur; restoran ekle/duzenle, kullanici baglama, entegrasyon yonetimi ve audit log adimlari net siralanmistir.

## Bir Sonraki Urun Kontrolu

Bu senaryonun gercekten "evet" kalmasi icin bir sonraki kontrol listesi:

- Yeni siparis modalinda zorunlu alanlar, toplam hesaplama ve bos sepet validasyonu test edilmeli.
- Siparis durum degisimleri icin basarili ve hatali Supabase cevaplari kullaniciya daha net durum mesaji vermeli.
- Muhasebe formlarinda negatif tutar, gecersiz tarih ve eksik kategori gibi durumlar kullanici dostu sekilde engellenmeli.
- platform operator panelinde restoran ekle/duzenle akisi tamamlandiginda audit log kaydi zorunlu hale getirilmeli.
- Kritik hesaplama fonksiyonlari icin birim test eklenmeli.
- Production oncesinde HTTPS, Supabase RLS politikalari, env degiskenleri ve Nginx domain ayari tekrar kontrol edilmeli.
