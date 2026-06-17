# Update and Release Runbook

Son guncelleme: 2026-06-08

## Amac

Bu dokuman Restoyonet icin guvenli guncelleme akisini tanimlar. Hedef; her yayin oncesi test almak, yayinlanan dosyalari surumlemek, eski yayini yedeklemek, sorun olursa hizli rollback yapabilmek ve kullaniciya yeni surum geldigini bildirmektir.

## Mevcut Guncelleme Altyapisi

- `npm test` hesaplama kurallarini kontrol eder.
- `npm run build` production frontend paketini uretir.
- `deploy/deploy-vps.sh` test, build, surum dosyasi, yedekleme ve yayinlama adimlarini tek komutta calistirir.
- `deploy/rollback-vps.sh` son yedegi veya verilen yedek dizini geri yukler.
- `/version.json` yayinlanan build kimligini tasir.
- Uygulama arka planda `/version.json` kontrol eder ve yeni build varsa kullaniciya yenileme bildirimi gosterir.

## VPS Guncelleme Akisi

Sunucuda proje klasorunde:

```bash
git pull
chmod +x deploy/deploy-vps.sh deploy/rollback-vps.sh
DEPLOY_TARGET=/var/www/restoyonet ./deploy/deploy-vps.sh
```

Alternatif olarak:

```bash
DEPLOY_TARGET=/var/www/restoyonet npm run deploy:vps
```

Script varsayilan olarak:

- Bagimliliklari `npm ci` ile kurar.
- Testleri calistirir.
- Production build alir.
- `dist/version.json` icine app, version, buildId ve builtAt yazar.
- Mevcut `/var/www/restoyonet` icerigini `/var/www/restoyonet-backups` altina yedekler.
- Yeni `dist/` icerigini yayin klasorune kopyalar.
- Son 5 yedegi tutar.
- Nginx varsa `nginx -t` ve reload dener.

## Ortam Degiskenleri

Scriptler su degiskenlerle ozellestirilebilir:

```bash
APP_NAME=restoyonet
DEPLOY_TARGET=/var/www/restoyonet
BACKUP_ROOT=/var/www/restoyonet-backups
KEEP_BACKUPS=5
BUILD_DIR=dist
```

## Rollback Akisi

Son yedege donmek icin:

```bash
DEPLOY_TARGET=/var/www/restoyonet ./deploy/rollback-vps.sh
```

Alternatif olarak:

```bash
DEPLOY_TARGET=/var/www/restoyonet npm run rollback:vps
```

Belirli bir yedege donmek icin:

```bash
./deploy/rollback-vps.sh /var/www/restoyonet-backups/restoyonet-20260608120000
```

Rollback sonrasi kontrol:

- Ana sayfa aciliyor mu?
- Login calisiyor mu?
- Siparisler ve muhasebe ekrani veri gosteriyor mu?
- Tarayicida eski hatali build dosyasi cache'ten gelmiyor mu?

## Release Oncesi Kontrol Listesi

- `npm test` basarili.
- `npm run build` basarili.
- Supabase migration varsa SQL dosyasi gozden gecirildi.
- RLS politikalari yeni tablo veya kolonlara gore kontrol edildi.
- `service_role`, `sb_secret_` veya platform credential bilgisi frontend'e eklenmedi.
- Nginx config degistiyse `sudo nginx -t` basarili.
- Kritik akislarda manuel smoke test yapildi: login, siparis olusturma, odeme, muhasebe, raporlar.

## Release Sonrasi Kontrol Listesi

- Domain aciliyor.
- `/version.json` yeni build bilgisini donduruyor.
- `/index.html` `Cache-Control: no-cache` ile donuyor.
- JS/CSS assetleri immutable cache ile donuyor.
- Kullanici yeni build geldiginde yenileme bildirimi alabiliyor.
- Supabase Auth ve veri okuma/yazma islemleri calisiyor.

## Sinirlar

Bu altyapi bilincli olarak basit tutuldu. CI/CD, mavi-yesil deploy, otomatik migration ve gozlemleme henuz eklenmedi. Trafik ve operasyon buyudukce bir sonraki asama GitHub Actions veya benzeri bir CI/CD hattina gecmektir.
