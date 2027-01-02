# Derinay

Tek kişilik klinik psikoloji muayenehanesinin yönetim paneli. Danışan, seans, makbuz, ödeme, gelir ve gider, vergi ve kişisel harcama tek arayüzde. Arayüz Türkçe, tek kullanıcı, tek şifre.

- **Klinik**: genel bakış, haftalık ajanda, danışan dosyası (seans notları, hedefler, ölçekler, paketler, belge bağlantıları), bekleme listesi.
- **Finans**: gelir ve gider, serbest meslek makbuzu, ödemeler, vergi tahmini, analiz. Makbuz, danışan dosyası ve yıllık rapor yazdırılabilir.
- **Yaşam**: kişisel harcama, yedekleme (CSV, JSON ve geri yükleme), ayarlar.

## Yığın

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion, Recharts, Drizzle ORM, Neon Postgres, next-auth 5.

## Çalıştırma

```bash
npm install
cp .env.example .env.local   # değerleri doldur
npm run db:push              # şemayı veritabanına uygula
npm run db:seed              # isteğe bağlı demo veri; bütün tabloları siler
npm run dev                  # http://localhost:3000
```

`db:seed` ve ekran görüntüsü betiği için ayrı bir demo veritabanı kullan, gerçek veriyle çalıştırma.

## Ortam Değişkenleri

| Ad | Ne için |
|---|---|
| `DATABASE_URL` | Neon Postgres bağlantısı |
| `AUTH_SECRET` | Oturum imzası |
| `APP_PASSWORD` | Panelin giriş şifresi |
| `NEXT_PUBLIC_APP_URL` | Paylaşım bağlantılarının kök adresi |

`AUTH_SECRET` ve `APP_PASSWORD` olmadan giriş çalışmaz.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` / `build` / `start` | Geliştirme, üretim derlemesi, üretim sunucusu |
| `npm run lint` / `typecheck` | ESLint, TypeScript |
| `npm run db:push` / `db:check` | Şemayı uygular / kolonların oluştuğunu sınar |
| `npm run db:dump -- yedek.json` / `db:restore -- yedek.json` | JSON yedek alır / geri yükler |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:reset-owner` | Ayarlardaki kişi adını siler |

Şema değişikliğinde sıra: `db:dump` → `db:push` → `db:check`.

## Yayın

Vercel (`fra1`). Yalnız `main` yayınlanır, öteki dallar derlenmez (`vercel.json`). Şema ve seed yayında çalışmaz, elle uygulanır. Yayın kontrolü: `/api/health`.

Mimari, iş kuralları ve tasarım sistemi: [`CLAUDE.md`](CLAUDE.md).
