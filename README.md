# Small-Cafe (RestoYonet)

Restaurant management app for menu, orders, tables, delivery, accounting,
reports, settings, roles, and Supabase-backed operations. Built with
React + Vite + TypeScript, Tailwind, Zustand, and Supabase.

## Stack

- React 18 + Vite 8 + TypeScript
- Tailwind CSS 3
- Zustand (state)
- Supabase (auth + Postgres + RLS)
- Vitest (unit) + Playwright (e2e)

## Quick Start

```bash
npm ci
cp .env.example .env.local       # sonra .env.local içini doldur
npm run dev                       # http://localhost:5173
```

`.env.local` için iki değer gerekir (Supabase Dashboard > Project Settings > API):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Bu değerler yoksa uygulama `demo` modunda açılır ve mock data ile çalışır.
Supabase bağlantısı geçerli olduğunda otomatik olarak gerçek veriye geçer.

## Scripts

| Script              | Açıklama                                    |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | Vite dev server (HMR)                       |
| `npm run build`     | `tsc -b` + `vite build` → `dist/`           |
| `npm run preview`   | Production build'i lokal serve et          |
| `npm test`          | Vitest birim testleri (run)                 |
| `npm run deploy:vps`| VPS deploy scripti (`deploy/deploy-vps.sh`) |
| `npm run rollback:vps` | VPS rollback (`deploy/rollback-vps.sh`) |

## Supabase Kurulumu

Detaylı adımlar için bkz. [SUPABASE_SETUP.md](SUPABASE_SETUP.md). Kısa
özet:

1. Supabase'de yeni proje oluştur.
2. `.env.local` içine URL + anon key yaz.
3. SQL Editor'da `supabase/new_project_setup.sql` çalıştır (tablolar,
   indeksler, `updated_at` triggerları, RLS, demo menü seed'i).
4. `supabase/fix_rls_recursion.sql` — gerekirse RLS recursion hatası için.
5. `supabase/reset_menu_read_policies.sql` — menü RLS'i sıfırlamak için.

### Auth Kullanıcısını Profile Bağlama

SQL Editor'da `supabase/link_user_profile.sql` içindeki
`CHANGE_ME@example.com` placeholder'ını gerçek email ile değiştir ve
çalıştır. Toplu bağlama için `supabase/link_users_profiles_bulk.sql`.

Rol-restoran eşleşmesini doğrulamak için `supabase/check_user_profile_role.sql`.

### Schema Migrasyonları (yardımcı)

| Dosya                                       | Ne zaman                                  |
| ------------------------------------------- | ----------------------------------------- |
| `supabase/add_consumable_items_table.sql`   | `public.consumable_items` tablosu yoksa   |
| `supabase/add_order_location_columns.sql`   | `orders` üzerinde konum kolonları yoksa   |
| `supabase/add_restaurant_settings_columns.sql` | `restaurant_settings` kolonları eksikse |
| `supabase/rename_operator_to_platform_operator.sql` | Eski `operator`/`owner`/`admin` rolü varsa |

## Roller

Uygulama 7 rol destekler. Her biri için Supabase Auth'ta bir kullanıcı +
`profiles` satırı gerekir:

- `restaurant_owner`
- `restaurant_manager`
- `cashier`
- `staff`
- `kitchen`
- `courier`
- `platform_operator`

Her rolün gördüğü sayfalar `src/utils/permissions.ts` içinde tanımlı.
Login sonrası yönlendirme `getDefaultPathForRole()` ile yapılır.

## Test

```bash
npm test            # vitest run
npx playwright test # e2e (kurulum gerekir: npx playwright install)
```

## Deployment

Detaylar: [DEPLOYMENT.md](DEPLOYMENT.md). Kısa özet:

```bash
npm ci
npm run build       # dist/ üretilir
# dist/ bir static host'a (VPS + Nginx, Netlify, Vercel static, vb.) serve edilir
# SPA fallback: tüm yollar index.html'e düşmeli
```

VPS deploy/rollback için `npm run deploy:vps` ve `npm run rollback:vps`.

## Dizin Yapısı

```
src/
  components/    # UI bileşenleri (auth, layout, ui)
  pages/         # Route-level sayfa bileşenleri
  store/         # Zustand store'lar (auth, order, expense, consumable, settings, ...)
  services/      # Supabase ve diğer dış servis adapter'ları
  utils/         # permissions, format, helpers
  test/          # vitest testleri
supabase/        # SQL şema + seed + helper scriptleri
deploy/          # VPS deploy + rollback scriptleri
docs/            # next-actions, release notes, ...
```

## Dokümanlar

- [SUPABASE_SETUP.md](SUPABASE_SETUP.md) — veritabanı + auth kurulumu
- [DEPLOYMENT.md](DEPLOYMENT.md) — production deploy
- [docs/next-actions.md](docs/next-actions.md) — sıradaki yapılacaklar (P0–P3)
