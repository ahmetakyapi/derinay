# Derinay — Proje Rehberi (CLAUDE.md)

> Canlı dokümantasyon: yeni işe başlamadan oku; yapı değişince (tablo, sayfa, desen) burayı
> da güncelle. Burada yalnız koddan çıkarılamayan kurallar ve gerekçeleri durur — dosya
> listesi için `ls`, ayrıntı için ilgili dosyanın başlık yorumu.

## Commit yazarı

Commitler her zaman `Ahmet Akyapı <ahmetakyapii@gmail.com>` adına atılır;
yazarı yalnızca "Claude" olan commit atılmaz. Claude, mesajın sonundaki
`Co-Authored-By: Claude …` satırıyla ortak yazar olarak görünür. Oturum
başında, ilk committen önce:

```bash
git config user.name "Ahmet Akyapı"
git config user.email "ahmetakyapii@gmail.com"
```

Bu kural sahibinin tüm repolarında geçerli (9 Ekim 2026).

---

## 1. Proje

**Derinay**: tek kişilik klinik psikoloji muayenehanesinin yönetim paneli — danışan, seans,
makbuz, ödeme, gelir-gider, vergi ve kişisel harcama tek, sakin arayüzde.

- Tek kullanıcı, tek şifre (next-auth v5, bkz. §9). Sahibin adı/unvanı **kodda tutulmaz**:
  Ayarlar → İşletme Kimliği (`settings.business`) → `getOwnerIdentity()`.
- Arayüz tamamen **Türkçe**; para ₺ / `tr-TR`; Türkçe ay/gün adları.
- Marka: orkide işareti `BloomMark` (bkz. §7 Marka); makbuz no `DER-YYYY-NNN`.

## 2. Yığın

| Katman | Seçim | Not |
|---|---|---|
| Framework | Next.js 16 App Router + React 19 (Turbopack) | Server Component varsayılan; `proxy.ts` (§9) |
| Stil | Tailwind v4, `tailwind.config.ts` `@config` ile | `postcss.config.js` (`@tailwindcss/postcss`) ŞART; v3 kaskadı korunur (§10) |
| Hareket | `motion` (`motion/react`) `LazyMotion` + `m.*` + Lenis (yalnız landing) | GSAP yok; `framer-motion` import etme; `motion.div` DEĞİL `m.div` (§7 Hareket) |
| Grafik | Recharts | `components/charts/`, sayfalar `charts/lazy`den alır |
| DB | Neon Postgres + Drizzle (`neon-http`) | `@neondatabase/serverless`, `pg` DEĞİL |
| Tema | next-themes 0.4 | `defaultTheme="light"`, `enableSystem={false}` |
| Font | fontsource paketleri | next/font YASAK (§7 Tipografi) |
| İkon | lucide-react | |
| Lint | ESLint 9 flat (`eslint.config.mjs`, eslint-config-next 16) | `npm run lint` = `eslint .`; `next lint` yok |
| Deploy | Vercel `fra1` | bkz. §11 |

## 3. Komutlar

```bash
npm run dev | build | typecheck | lint
npm run db:push        # şemayı Neon'a uygula (drizzle-kit push)
npm run db:check       # push sonrası kolonlar gerçekten oluştu mu
npm run db:dump -- yedek.json      # ham JSON yedek (select *) — şema değişikliğinden ÖNCE
npm run db:restore -- yedek.json   # CLI geri yükleme (tek db.batch)
npm run db:seed        # demo veri — TÜM tabloları siler; dolu DB'de `-- --force` ister
npm run db:studio
SHOTS_DEMO=1 node scripts/capture-shots.mjs   # landing görüntüleri (yalnız localhost + demo DB)
npm run db:reset-owner # settings'teki kişi adını sil (`-- --all` = tüm kimlik)
```

- **Şema değişikliği akışı**: `db:dump` → şemayı değiştir → `db:push` → `db:check`.
  Dump ham SQL kullanır çünkü şema dosyası DB'nin ilerisindeyken Drizzle olmayan kolonu
  seçip patlar; push sessizce yarım kalabilir, `db:check` yakalar.
- `npm run build`'i dev açıkken çalıştırma (§10).
- Kurulum: `.env.local` (`DATABASE_URL`, `AUTH_SECRET`, `APP_PASSWORD`) → `db:push` → `db:seed` → `dev`.

## 4. Mimari

- **Okuma**: sayfalar Server Component; `lib/queries.ts` (`import 'server-only'`)
  fonksiyonlarını `await` eder. Sorgular düz/serileştirilebilir obje döner (`numeric` → `Number()`).
- **Yazma**: yalnız Server Action (`app/actions/*.ts`, `'use server'`). Doğrula, `{ ok, error? }`
  dön, `lib/revalidate.ts` yardımcılarıyla tazele (§9). Formlar `'use client'`,
  `useTransition` + `router.refresh()`.
- **API route yalnız üç**: `api/auth` (NextAuth), `api/export` (CSV/JSON indirme), `api/health`.
  Yeni mutasyon = yeni action, route değil.
- **DB** (`lib/db.ts`): lazy Proxy — `neon()` ilk sorguda kurulur, `DATABASE_URL`
  olmadan build patlamaz. Dashboard layout'u `force-dynamic`.

## 5. Nerede Ne Var

- `app/page.tsx` — landing; yalnız **bileşim** (bölümler `components/landing/`, Header/Footer
  `components/layout/`). Sıra: açılış → kahraman → vitrin → `#panel` → `#gun` → `#defter`
  → `#finans` → `#guven` → kapanış → altlık. Yeni bölüm → Header `NAV_LINKS`'e çapa.
- `app/(dashboard)/dashboard/*` — panel sayfaları (her birinin `loading.tsx`'i var).
  Sayfa listesi = `DashboardShell` → `NAV_GROUPS`.
- `app/{invoices,clients,reports}/[…]/print` — kabuk DIŞI yazdırma sayfaları (makbuz,
  danışan dosyası, yıllık rapor; `?auto=1` diyaloğu açar). PDF = tarayıcı print, kütüphane yok.
- `app/actions/` — mutasyonlar (seans action'ları `notes.ts` içinde).
- `app/error.tsx`, `global-error.tsx`, `not-found.tsx` — Next varsayılan ekranı ASLA görünmez.
- `lib/` — `schema`, `queries`, `finance` (vergi/makbuz hesabı), `constants` (enum + Türkçe
  etiket sözlükleri + `STATUS_TONE` + `TAX` + `BUSINESS` varsayılanları), `format`,
  `palette` (grafik renkleri), `variants` (motion), `revalidate`, `quotes`, `auth`, `db`.
- `components/ui/` — ortak primitifler (§7 Envanter). `components/motion/` — hareket
  sistemi. `public/shots/` + `lib/shots.json` — landing'in gerçek panel görüntüleri (§10).
- `scripts/` — seed, dump, restore, check-schema, reset-owner, capture-shots (`db-env.ts`: `DATABASE_URL`
  yoksa yığın izi yerine ne yapılacağını yazar).

## 6. Veri Modeli ve İş Kuralları (`lib/schema.ts`)

Para alanları `numeric(12,2)` (string döner → `Number()`). Her FK'de `onDelete` açık.

- **clients** — status (active/paused/completed), birthDate (doğum günü hatırlatması),
  consentGiven (KVKK onam), sessionFee, colorTag, avatarUrl (istemcide ~192px'e
  küçültülmüş data-URI), tags[], notes.
- **sessions** — clientId→cascade, date, durationMin, status (scheduled/completed/cancelled/no_show), fee, note.
- **clientNotes** (Seans Defteri) — kind (session/observation/homework/important),
  mood (great/good/neutral/low/difficult), pinned, goalId→clientGoals (set null).
- **transactions** — type (income/expense), **scope** (business/personal), amount, category
  (serbest metin, datalist önerili), recurring ("sabit giderleri kopyala" önceki aydan alır),
  clientId→set null, `kdvRate`/`kdvAmount` = İNDİRİLECEK KDV (yalnız işletme gideri;
  `amount` KDV DAHİL, `kdvAmount` `extractKdv` ile içinden ayrılır).
- **invoices** — Serbest Meslek Makbuzu (UI'da "Makbuzlar"): subtotal (brüt), kdv*, stopaj*,
  total = brüt − stopaj + KDV, status (draft/sent/paid/overdue). Hesap TEK yol: `calcMakbuz`.
- **payments** — tahsilat defteri: clientId→cascade, invoiceId→set null, method (cash/card/transfer).
- **sessionPackages** — ön ödemeli paket. Kullanım = satın almadan sonra **tamamlanan** seans
  sayısı (`getClientDetail().activePackage`). `recordIncome` ile işletme geliri de yazılabilir.
- **clientGoals** (active/achieved/paused, achievedAt), **clientScores** (ölçek zaman serisi →
  `ScoreTrend`), **clientDocuments** (yalnız Drive/iCloud **bağlantısı** — KVKK gereği dosya saklanmaz).
- **waitlist** — `convertWaitlist` danışana taşır ve kaydı siler.
- **settings** (anahtar-değer): `business`, `tax` (kdvRate/stopajRate/incomeTaxRate),
  `reminder_template`, `debt_reminder_template`, `income_goal`, `last_backup_at`.
  `getBusinessInfo()`/`getTaxSettings()` varsayılanların üstüne uygular.
  `saveReminderTemplate(value, kind)` — `kind` verilmezse seans şablonu yazılır; borç metni için `'debt'` ŞART.
- **users** — kullanılmıyor (auth DB'siz).

**Kurallar (hepsi tek kaynak — ikinci hesap yazma):**
- **`scope`**: `business` = kliniğin finansı; `personal` yalnız Kişisel sekmesi. Dashboard,
  finans, vergi ve analiz sorguları `scope='business'` filtreler.
- **KDV beyanı** = hesaplanan − indirilecek, `lib/finance.ts` → `taxSeries()`; aylık seri
  yılbaşından DEVREDEN KDV zinciriyle kurulur. Dashboard, Vergiler, Analiz ÜÇÜ de bunu okur.
- **Stopaj mahsubu**: makbuzda kesilen stopaj gelir vergisi tahmininden düşülür, negatife inmez.
- **Bekleyen tahsilat = AÇIK MAKBUZ** (`sent` + `overdue`), ödeme kayıtlarından değil
  (`getOutstandingBalances`) — aksi halde "Ödendi" + ödeme kaydı borcu iki kez kapatıyordu.
- **Otomatik vade**: `listInvoices`/`getDashboard` vadesi geçen `sent` makbuzu idempotent
  `overdue` yapar (`autoMarkOverdue`).
- **Çakışma**: `createSession`/`updateSessionTime` üst üste binen seansı reddeder (`findConflict`,
  iptal/gelmedi hariç).
- **Bir süredir gelmeyen danışan** (`getDashboardReminders().silentClients`): aktif, ileri
  planlı seansı yok, son tamamlanan seansı 21+ gün önce. Hiç seansı olmayan yeni kayıt hariç.

## 7. Tasarım Sistemi — "Atölye"

Sanat galerisi / kâğıt estetiği. **Light varsayılan**: sıcak kâğıt `--bg #f4eee2` +
suluboya yıkamaları + grain. Dark "gece galerisi": `--bg #04070d`.

### Renk
- `tailwind.config.ts` paleti **remap** eder (sınıf adı aynı, değer Derinay'ın):
  `slate`→mürekkep, `indigo`→çam (birincil), `emerald`→adaçayı (gelir), `rose`→terracotta
  (gider), `amber`→okra (vergi/vurgu), `sky`→pus, `violet`→erik, `teal`/`cyan`→okaliptüs/su.
  **`blue/purple/orange/pink` KULLANMA** — remap edilmedi, paletle çatışır.
- Token'lar `globals.css`: `--pine/--sage/--gold/--clay/--mist`, `--paper/--line/--ink/--bg/--sand`.
  Grafik renkleri `lib/palette.ts` (`CHART`, `CHART_SERIES`). **Hardcoded hex yok.**
- **Opaklık ölçeği**: Tailwind v4'te renk modifier'ı her tam sayıyı kabul eder (`/12`, `/7`,
  `/2.5`); config'e eklemek gerekmez. Config'teki `8` ve `12` v3 mirası (v3'te 5'in katı
  OLMAYAN değer hiç CSS üretmiyordu) — zararsız, yenisini ekleme. Kanonik yazım `/4`,
  `/[0.04]` değil.
- **Koyu varyant** `globals.css` → `@custom-variant dark (&:is(.dark *))` — v3 `'class'`
  stratejisinin birebir seçicisi: `.dark` öğesinin kendisi `dark:` almaz, ALTI alır.
- **Soluk metin kontrastı (ölçüldü)**: tek başına `text-slate-400` kâğıtta 2.87:1 (AA altı);
  `dark:text-slate-500` koyuda 3.78:1. Doğru ikili **`text-slate-500 dark:text-slate-400`**
  (4.77 / 6.29). Landing gövdesi `text-slate-600 dark:text-slate-400`.
- Yüzey sınıfları: `.glass` (kart), `.glass-static` (backdrop-filter'sız, hareket eden kart),
  `.surface` (modal), `.chip`, `.field`/`.field-label`, `.band-sand`. Hepsi iki temalı.
  `.dark` tek başına da token'ları koyuya çevirir (`html.dark, .dark`) — landing'in "gece
  adaları" (vitrin, güven, altlık) açık temada da koyu alt ağaçtır; içinde `text-[var(--ink)]`.

### Tipografi
- **Tek aile Schibsted Grotesk** (gövde + başlık); ayrım ağırlık + sıkılıktan. `.font-display`
  yalnız tracking daraltır (`-0.032em`, `h1.font-display` `-0.04em`), ağırlık SET ETMEZ.
- Rakam: IBM Plex Mono (`font-mono` + `tabular-nums`) — yalnız gerçek sayısal içerik
  (tutar, tarih, saat, sayaç, makbuz no), ≥12px, ek tracking yok.
- **Vurgu yüzü Fraunces italik** (`font-serif`, SOFT 100) yalnız landing manşetindeki
  "Dinlendir"de. Font yalnız o harflerin 2 KB'lık alt kümesi (`public/fonts/fraunces-dinlendir.woff2`,
  `unicode-range` globals.css'te); kelime değişirse dosyayı yeniden üret (`public/fonts/README.txt`). Başka dekoratif italik YOK; italik yalnız gerçek alıntı ve not satırında.
- **Yükleme fontsource, next/font DEĞİL** (9 Ekim 2026): Vercel'de next/font sunucu HTML'i ile
  CSS'e farklı sınıf hash'i yazdı, `--font-sans-face` tanımsız kaldı, canlı site Times'a
  düştü (yerelde tekrar etmedi). `layout.tsx`'te CSS import; aile adları `globals.css`'te sabit.
  Canlı kontrol: `getComputedStyle(document.body).fontFamily` Schibsted göstermeli.
- **₺**: Schibsted'in U+20BA glifi £ gibi çizilir. `DerinayLira` @font-face (yalnız U+20BA,
  `public/fonts/lira.woff2`) `--font-sans` ve `--font-display` listelerinin **en başında**;
  oradan kaldırma. Aile `body { font-family: var(--font-sans) }`'tan gelir — `<body>`/`<html>`'e
  aileyi sabitleyen sınıf verme, yoksa ₺ yine £ olur.
- **Okunur küçük etiket (Ekim 2026, sahibinin isteği)**: kart/bölüm başlığı
  `text-[15px] font-semibold` normal harf. KPI/meta/çip/tablo başlığı sans, normal harf,
  ≥12px (tipik `text-[13px] font-medium text-slate-600 dark:text-slate-400`). Küçük metinde
  `uppercase` ve `tracking-[0.1em+]` YOK; 12px altı metin yok (avatar baş harfi hariç).
- **Eyebrow/künye YOK (Ekim 2026: "hem okunmuyor hem kötü görünüyor")**: başlık üstü mono
  `(0N) Ad`, `No. 01`, `PageHeader` üstü grup adı, kart içi `01 / 03` sayacı — landing'de de
  panelde de geri ekleme. Gerçek bilgi (tarih, sayım, selamlama) başlığın ALTINDA `subtitle`.
  İşlevsel etiketler (form, KPI, tablo başlığı, çip, menü) kapsam dışı.
- **Satır kırılımı**: başlıklara `text-wrap: balance`, paragraflara `pretty` (globals.css);
  tek kelime alt satıra düşmez. Manşet `leading` ≥ 1.0 (Türkçe şapka/kuyruk değmesin).

### Metin
- **Title Case**: sayfa/bölüm/kart/modal başlıkları, **alt başlıklar** (`PageHeader subtitle`,
  landing başlık altı tek satır, kahraman alt başlığı — Ekim 2026), düğme/bağlantı, form
  etiketi, sekme, menü, rozet/filtre (`lib/constants.ts` sözlükleri), tablo başlığı, eylem `title`'ı.
- **Cümle düzeni**: çok cümleli gövde, kart açıklaması, modal `description`, `placeholder`,
  `hint`, boş durum cümlesi, onay sorusu ("Seans silinsin mi?"), hata cümlesi, mono mikro
  etiket ("3 gün önce").
- **Türkçe tuzağı**: `capitalize`, `.toUpperCase()`, `title()` KULLANMA (`i → I`, `İ` değil);
  metni elle yaz. Bağlaçlar (ve, ile, için, de/da) başta değilse küçük; kısaltma olduğu gibi (KDV, CSV, VKN).
- **Günlük Türkçe** (landing + giriş): herkesin kullandığı kelime, düz net cümle; edebi kurgu
  cümle yok. KULLANMA → yerine: "pratik" (muayenehane) · "atölye", "emanet", "künye/plaket"
  · "parola" → "şifre" · "duygu izleği" → "ruh hali takibi" · "sessizleşen danışan" →
  "bir süredir gelmeyen danışan".

### Bileşen Envanteri (yenisini yazmadan önce bunlar)
- `PageHeader title subtitle action` — `title` ReactNode; solda dikey `BrushPull`. `eyebrow` yok.
- `components/brand/Brush.tsx`: `BrushPull` (dikey, sayfa başlığı), `BrushSweep` (yatay,
  manşet vurgusu) — ikisi DOLGU geometrisi, ince `stroke` değil.
- `StatCard label value icon accent change hint roll trend` — `icon` **render edilmiş element** (§10).
  `roll`: rakamlar yüklemede yuvarlanır (`RollingNumber`, JS'siz, SSR'da son değer; 0'dan
  SAYAN sayaç kaldırıldı — ölçülmüş veri 0'dan sayılmaz). `trend={{ values, title }}`: sağ altta
  mürekkep eğrisi (`Sparkline`, sm+).
- `Sparkline values title` — eksensiz eğilim çizgisi, renk `currentColor`, kalemle çekilir (`.ink-draw`).
- `SessionHeatmap data end weeks` (Analiz → Seans Ritmi) — kare boyu kart genişliğinden
  (container query); bitiş günü prop'tan, `Date.now` değil (hidrasyon).
- `.beam` — çerçevede dolaşan ışık; YALNIZ süren iş (panelde: şu an süren seans). Süs değil.
- `StatusBadge label tone` (emerald/amber/slate/sky/red/indigo/violet; `STATUS_TONE[...]`).
- `Avatar name color size src` — `sensitive` otomatik.
- `Modal open onClose title description` — **portal ile `document.body`'ye** (backdrop-filter'lı
  ata `fixed`'i hapseder). Mobilde bottom-sheet, sm+ ortalı kart.
- `Field label hint` + `Input/Select/Textarea`; gönderim `SubmitButton pending` (spinner +
  `aria-busy`) — elle submit düğmesi yazma.
- `StatusPillSelect` — satır içi durum (Session/InvoiceStatusSelect bunun üstünde).
- `ConfirmDialog` — yıkıcı VE geri alınamaz her işlem onay ister (silme, danışana çevirme, geri yükleme).
- `DeleteButton action={fn.bind(null,id)} redirectTo confirmText` — kişi adı geçiyorsa `<span className="sensitive">`.
- `404` (`not-found.tsx`): boş gece penceresi (hilal, yıldız) + kendiliğinden çizilen orkide.
- `SessionJourney` (danışan detayı → Seans Yolculuğu): ilk seanstan bugüne çizgi; noktalar
  durum + o günün ruh hali, üstte hedef/ölçüm/paket taşları. Sunucuda çizilir; telefonda
  `direction: rtl` kap + `ltr` içerik ile açılışta en yeni uçta durur (JS'siz).
- Giriş gece panelinin yırtık kenarı `.ink-seam-mask` — panelin KENDİ maskesi
  (`public/ink-seam-mask.svg`, `lib/ink.ts` dalgası); panel `--seam` kadar sağ sütuna taşar.
  Ayrı düz renkli şerit KOYMA: panelin içi (orkide, ışık) yanında düz kesilip "kesik kart" gibi duruyordu.
- Form penceresi eylemleri `.modal-actions` (telefonda altta yapışkan, uzun formda Kaydet hep
  görünür); kısa alan çiftleri `min-[360px]:grid-cols-2`; onay kutusu `.check`. `Field` bir
  `<label>`dır: içine DÜĞME koyma, etikete dokunmak ilk düğmeyi basar (gider formunda KDV'yi siliyordu).
- `.tap`: küçük düğmenin dokunma alanını yalnız dokunmatik ekranda ≥44px boya büyütür (görünüm
  değişmez); ikon düğmesine `.tap-icon` da ekle, `truncate` metin bağlantısında `.tap-text` kullan
  (`overflow-hidden` ::after'ı keser).
- Genel Bakış `dashboard/(overview)/`da: `loading.tsx`i `dashboard/` köküne koyma, alt sayfalar
  kendi iskeletinden önce Genel Bakış'ınkini gösteriyordu.
- `PrintSheet` — üç yazdırma sayfasının ortak kâğıdı; telefonda alt alta, baskıda masaüstü düzeni.
- `EmptyState icon title description action` — server bileşeni, `icon` lucide bileşeni alır.
- Grafikler `charts/lazy.tsx` üzerinden (dynamic + iskelet): AreaTrendChart, CategoryDonut,
  MonthlyBar, CumulativeArea, TaxRadial, TaxBars, ScoreTrend. Yeni grafik → bileşen + lazy export.
- `DayHorizon` (Genel Bakış'ın tepesi): günün ufku; güneş saate göre yerinde, seanslar çizgide
  nokta, cümle sıradaki seansı söyler. `ReminderList` tüm hatırlatmaları tek listede toplar
  (alıntı kartı kaldırıldı). `MoodTrail`: beş düzeyli ruh hali çizgisi.
- `landing/Shot name alt sizes theme?` — `lib/shots.json`'dan gerçek ekran görüntüsü (iki tema,
  lazy). Gizli sekmedeki `Shot`'ı bölüm görünene kadar BASMA (`warm` deseni, Showcase):
  hepsi baştan inince telefonda ilk yük 583 KB'tı, 183 KB oldu.
- Para ekseni `formatAxisTRY`; "şu an" gereken her yerde `wallClockNow()` (Vercel UTC'de koşar,
  `new Date()` günü ve saati 3 saat geri gösterir). Süreç saat dilimini değiştirme.
  Tarih alanı varsayılanı `todayInput()` (`toISOString` gece 00–03 arası dünü verir).

### Marka ve Yerleşim
- **Marka**: mürekkep damgası — `bg-slate-900` kare + orkide `BloomMark` + altın nokta
  (Shell, Header, print sayfaları aynı).
- **Navigasyon**: `DashboardShell` → `NAV_GROUPS` (Klinik / Finans / Yaşam). Mobil alt sekme
  `TAB_ITEMS` (Genel/Ajanda/Danışan/Finans/Menü) — yeni sayfa ilgili sekmenin `match`'ine.
  İçerik `pb-28`; alta sabit pil/toast `bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-5`.
  Komut paleti (⌘K, `CommandPalette`): sayfalar + danışanlar + "Hızlı Ekle" (Yeni Seans/Danışan,
  Gelir / Gider — sayfalardaki diyalogların aynısı, kontrollü `open`/`hideTrigger` ile).
- **Mobil taban**: `.field` mobilde 16px (iOS zoom), `touch-action: manipulation`,
  `viewportFit: 'cover'` + `env(safe-area-inset-*)` payları.
- **Özel imleç YOK** — tekrar ekleme.
- **Kahraman**: solda her ekranda TAM İKİ SATIR manşet ("İşini Düzenle," / "Kafanı Dinlendir");
  satırlar `whitespace-nowrap`, `[text-wrap:wrap]`, punto vw ile ölçeklenir. Üç ses:
  `font-extrabold` komut + `font-normal` soluk "Kafanı" + serif italik çam vurgu. Sağda kemerli
  "galeri penceresi" + bölüm adlı cam çipler (uydurma rakam YOK).
- **Vurgu sözcüğü tek yerde** (`text-indigo-700 dark:text-indigo-300`, fırçayla) — her başlıkta tik olur.
- **Landing bölüm düzeni tekrar etmez**: her bölüm yapısını ve hareketini içeriğinden alır
  (vitrin sekmeli gece adası, `#panel` satır listesi + yapışkan ekran — telefonda akordiyon,
  `#gun` sabit gökyüzünde sabahtan geceye üç an, `#defter` soldan açılan yolculuk çizgisi,
  `#finans` ziyaretçinin denediği makbuz (`calcMakbuz`), `#guven` çalışan gizlilik anahtarı).
  Var olan düzeni üçüncü kez kullanma. Açık tema ritmi: kâğıt / gece / kum (`#finans` `.band-sand`).
  Kapanış ile altlık TEK gece manzarası: aralarına kenar ya da paralaks koyma.
- **Eylem rengi tek**: çam (`indigo-600`); gece zemininde açık altın. Siyah birincil düğme yok.
- **Giriş kişinin seçimi**: landing çağrıları `/login`'e ("Giriş Yap"); PWA `start_url` `/`.
- **Gizlilik modu**: `html.privacy` + `.sensitive` — yalnız kimlik alanları bulanır. İsim/iletişim
  basan yeni bileşene `sensitive` ekle (bkz. §10 öznitelik ve iki katman tuzakları).

### Hareket Sistemi
Eğriler: `EASE_OUT_EXPO [0.16,1,0.3,1]` giriş, `EASE_IN_OUT [0.76,0,0.24,1]` perde/sahne
(`lib/variants.ts`; CSS `--ease-out-expo` / `--ease-in-out`).

- **Rota geçişi** (`RouteTransition`, kök layout): BÖLGE değişince (landing ↔ /login ↔ /dashboard)
  iki katlı çam perde + varılan yerin adı; panel içinde perde yok, tepede `.nav-ink` çizgisi.
  Belge düzeyinde yakalama evresinde tıklama dinlenir; bölge değişiyorsa `preventDefault()` +
  perde kapanınca `router.push`. 7 sn emniyet zamanlayıcısı.
- **Panel girişi saf CSS**: `.page-enter` çocukları `page-rise` ile kademeli; `PageHeader`
  `.title-mask`/`.brush-draw`/`.subtitle-rise`; KPI `.stat-rise`; kabuk `.shell-in`/`.nav-in`.
  Hepsi `backwards` dolgu — bitince transform kalmaz (kalsa `fixed` çocuklar hapsolur).
- **Kenar çubuğu**: aktif zemin `layoutId="nav-active"` (her `NavList` kendi `LayoutGroup`'unda —
  masaüstü + çekmece aynı anda bağlı olabilir); mobil sekme `tab-active`.
- **Açılış "Galeri Penceresi"** (`Preloader`, yalnız landing, oturumda bir kez, ~2 sn). **SAYAÇ YOK**
  (000→100 sayacı Ekim 2026'da kaldırıldı — her site kendi açılışını taşır, geri getirme).
  Kurulum saf CSS (`.intro-*`, ilk boyamada başlar); çıkış kemer deliği `clip-path` ile.
  Layout'taki engelleyici script `sessionStorage['derinay:intro']` varsa `html.intro-seen`
  koyar; JS çalışmazsa `intro-failsafe` 4.6 sn'de kaldırır. Kahraman `useIntroDone()` ile oynar.
  Ayrıntı `Preloader.tsx` başlığında.
- **Lenis yalnız landing** (`SmoothScroll`); panelin iç kaydırma alanları yerel kalır.
- **Tema geçişi**: `useThemeTransition` — View Transitions ile tıklanan noktadan daire; sınıf
  geri çağrı İÇİNDE elle değişir (next-themes efekti geç kalır). Düğme `ThemeToggleButton` (landing + panel ortak).
- **Panel kaydırma girişi** (Kasım 2026): ilk ekranın altındaki `.glass` kartlar
  `scroll-rise` ile görünüme girerken yükselir — saf CSS `animation-timeline: view()`,
  `@supports` + `prefers-reduced-motion: no-preference` içinde. Aralık px ile
  (`entry 0px entry min(100%, 220px)`), yüzde DEĞİL (uzun kart ekranda yarı saydam kalıyordu).
  `.page-enter`in doğrudan çocuğunda page-rise ile LİSTE olarak ve uzun el yazımıyla
  (kısa yazım nth-child gecikmelerini sıfırlar). `.stat-rise` hariç.
- **Suluboya kenarı** (`landing/InkEdge`): landing'de renk değişen her sınırda (kâğıt ↔ kum,
  kum/kâğıt → gece adası) sıfır yükseklikli kardeş öğe; bölümün İÇİNE konmaz (gece adaları
  `overflow-hidden`). Filtre (`feTurbulence`) durağan, yalnız sarmalayıcı `transform`u oynar.
- **Kahraman gün batımı**: kaydırdıkça güneş suya iner, gök koyulaşır, yıldızlar yanar
  (`GalleryWindow progress`). Hareket azaltmada gündüz hâli durur (CSS `!` sınıfları).
- **LazyMotion** (`MotionProvider`): bileşenler `m.*` kullanır — `motion.div` `strict` yüzünden
  hata verir. `domMax` ilk pakette; `import()` ile AYIRMA: Turbopack asıl kodu yine ilk pakete
  koyuyor, ayrı parça 283 baytlık yönlendirmeydi ve inmeyince landing boş kalıp "Giriş Yap"
  çalışmıyordu (Aralık 2026). İlk ekranda görünmesi ŞART olan şey yine CSS ile girer.
  Dosyada `m` adlı değişken/prop açma (JSX `m.div`'i gölgeler).
- **JS emniyeti** (`html.motion-off`): JS 6 sn'de çalışmazsa layout'taki satır içi script koyar;
  `data-enter` taşıyan öğeler ve `motion-reduce:` sınıfları son/durağan hâline geçer. SSR'da
  basılan, `initial`ı gizleyen her yeni landing öğesine `data-enter` ekle.
- **Kahraman girişi CSS** (LCP): başlık kelimeleri `RevealText cssDelay` (`.reveal-word`),
  paragraf `.hero-in-lcp` (opaklıksız — Chrome opacity 0 öğeyi LCP saymaz), düğmeler `.hero-in`.
  Hepsi `--intro-wait`e bağlı (perde ≈1,43 sn; `html.intro-seen` → hemen). Preloader
  `intro-seen`i kelimeler bitince ekler (erken eklenirse oynayan kelime sona zıplar).
- **Grafikler görününce yüklenir**: `charts/lazy` her grafiği `whenVisible` ile sarar (iskelet
  yerinde, 400 px kala bağlanır) — Recharts ilk yüklemeden çıktı.
- **Hareket azaltma**: CSS animasyon/gecikme sıfırlanır, perde ve Lenis atlanır, motion
  `MotionConfig reducedMotion="user"` (landing + Shell); kaydırmaya bağlı `style` değerleri ayrıca (§10).

## 8. Yeni Özellik Reçetesi

1. **Şema** → `lib/schema.ts` (FK'de `onDelete`, para `numeric`, `$inferSelect/$inferInsert`);
   enum'lar `lib/constants.ts`'e `as const` + Türkçe etiket + `STATUS_TONE`.
2. `db:dump` → `db:push` → `db:check` (§3).
3. **Okuma** → `lib/queries.ts` (`Number()`, gerekiyorsa `scope='business'`).
4. **Yazma** → `app/actions/<x>.ts` (doğrula, `{ ok, error }`, `revalidate*`).
5. **Form** → `components/forms/` — var olan bir `New*Dialog`'u kopyala.
6. **Sayfa** → `app/(dashboard)/dashboard/<x>/page.tsx` + `loading.tsx`; `PageHeader` + `.glass` kartlar.
7. **Navigasyon** → `NAV_GROUPS` + mobil `TAB_ITEMS` `match`.
8. **Yedek** → yeni tablo export (`api/export`) + restore (`app/actions/restore.ts` ve
   `scripts/restore.ts`, FK sırası §10) + seed temizliği + `scripts/dump.ts`.
9. **Seed** → demo dolu görünsün. 10. `typecheck` + `lint`; dev'i durdurup `build`.

Para/tarih hep `lib/format.ts` (`formatTRY`, `formatDate*`); KDV/vergi hep `lib/finance.ts`.

## 9. Kararlar

- **Auth**: next-auth v5 credentials, tek şifre (`APP_PASSWORD`), JWT (30 gün), adapter yok.
  `lib/auth.ts` her istekte proxy'de çalışır → **oraya `lib/db` import etme**. Korunan yollar
  `proxy.ts` matcher'ı (`/dashboard`, print sayfaları, `/api/export`); `/`, `/login`, `/api/health`
  açık. Next 16: `middleware.ts` → `proxy.ts` (`export { auth as proxy }`), Node çalışma zamanı.
- **Tazeleme** `lib/revalidate.ts`: `revalidateFinance()`, `revalidateSessions(clientId?)`,
  `revalidateClients()` (⌘K listesi dahil, layout düzeyi), `revalidateSettings()`. Yeni sayfa → ilgili gruba.
- Kişisel harcama ayrı tablo değil, `scope`.
- **Veri güvenliği**: tam yedek `/api/export?type=json` `last_backup_at` yazar, 14+ gün sonra
  dashboard hatırlatır. Geri yükleme tüm delete+insert'leri tek `db.batch()`'te yollar (Neon tek
  transaction); UI'da "GERİ YÜKLE" yazarak onay. Danışan silme isim yazarak onaylanır
  (`DeleteClientButton`). `serverActions.bodySizeLimit` 16mb (yedek yükleme).
- `next/image` kullanılmıyor (avatarlar data-URI, düz `<img>`); `images` config yok.

## 10. Tuzaklar

**Derleme / ortam**
- `postcss.config.js` (`@tailwindcss/postcss`) silinirse Tailwind derlenmez.
- `build` dev açıkken `.next`'i bozar (`Cannot find module './xxx.js'`): dev'i durdur → `rm -rf .next`.
  (Next 16 dev çıktısı `.next/dev`'e yazar; çakışmanın kalktığı burada ölçülmedi, kural duruyor.)
- `globals.css`'teki `@source '../lib'` (ve config `content`'indeki `./lib/**`) OLMALI —
  `CLIENT_COLOR_BG`, `MOOD_BG`, `STATUS_TONE` sınıfları orada; çıkarsa görünmez avatar.
- **Tailwind v4 ama v3 kaskadı** (Ekim 2026 geçişi): `globals.css` utility'leri KATMANSIZ basar
  (`@tailwind utilities;` bileşenlerden sonra, katmansız kurallardan önce). Bu dosyanın kuralları
  v3'ün düz kaskadına göre yazıldı (`h1.font-display` başlıktaki `tracking-*`'i, `.field:focus`
  genel odak halkasını yener); `@import 'tailwindcss'`e geçmek bunları sessizce el
  değiştirir — önce ekran görüntüsüyle karşılaştır. Punto ölçeği config'te v3 değerleriyle
  (mutlak satır yüksekliği), preflight farkları (kenarlık rengi, düğme imleci, tarih alanı
  dolgusu) `@layer base` uyum bloğunda.
- `-webkit-backdrop-filter` HER ZAMAN `backdrop-filter`'dan ÖNCE yazılır: v4'ün küçülticisi
  ters sırada standardı atıyor, Chrome'da cam bulanıklığı kayboluyordu.
- Next 16'da `params`/`searchParams` Promise — `await` et (sayfa, layout, route).
- drizzle-kit `.env.local`'i okumaz → `drizzle.config.ts` başında `dotenv`.

**Server / Client**
- Server'dan client bileşene lucide ikonu **element** olarak geçir (`icon={<X/>}`); bileşen referansı hata verir.
- Server Component'e motion/Recharts koyma; client parçaya ayır.
- next-themes: `<html suppressHydrationWarning>` + tema bağımlı bileşende `useMounted` guard.
- SSR'da görünmesi gereken kabuğa motion `initial` koyma — `opacity:0` HTML'e yazılır, JS
  gecikirse menü boş kalır. Kabuk girişleri CSS (`.shell-in`, `.nav-in`).
- `Intl` kısa para biçimi (`formatTRY(…, { compact })`) `minimumFractionDigits: 0`'ı AÇIK verir:
  verilmezse Node "1,0 B ₺", Chrome "1 B ₺" yazar → istemci bileşeninde hidrasyon hatası.

**Veri**
- `desc()` metin sıralar: `desc(priority)` 'normal'ı 'high'ın önüne koyar. Anlamlı sıra için
  `sql\`case when … then 0 else 1 end\``.
- `db.batch()` insert sırası = FK sırası: `clientGoals` `clientNotes`'tan ÖNCE (goalId); tek ihlal tüm geri yüklemeyi düşürür.

**Gizlilik**
- `aria-label`/`title`/`placeholder` bulanıklaşmaz — danışan adı veya tutar oraya yazılmaz.
- Gizlilik iki katman: `app/layout.tsx` engelleyici script `html.privacy`'yi ilk boyamadan
  önce koyar (saf CSS); React state SSR ile aynı (`false`) başlar, mount sonrası senkronlanır.
  State'i DOM'dan başlatma — hidrasyon uyuşmazlığı.

**Tipografi**
- `tabular-nums`'u `.font-display`/başlığa yazma: Schibsted'in `tnum`'u virgül ve noktayı
  1300 birimlik rakam yuvasına çevirir ("Defter Önce , Fatura"). Hizalı rakam = `font-mono`.
  (Doğrulama: `fontTools` ile GSUB `tnum` lookup'ı — tahmin etme.)
- next/font'a geri dönme, `DerinayLira`'yı font listelerinden çıkarma (§7 Tipografi).

**Hareket / yerleşim**
- `window.addEventListener('scroll', …)` ve `scrollY`'yi state'e yazmak YASAK → motion
  `useScroll()` + `useMotionValueEvent()` (Header deseni) ya da IntersectionObserver.
- `overflow-hidden` ata `position: sticky`'yi öldürür → yatay taşma için `overflow-x-clip` (landing `<main>`).
- Tailwind v4'te `translate-*`/`scale-*`/`rotate-*` ayrı CSS özellikleri (`translate`, `scale`,
  `rotate`); motion'ın satır içi `transform`u onları artık EZMEZ, ÜSTÜNE EKLENİR. Aynı öğeye
  hem `-translate-y-1/2` hem motion `y` verirsen çift kayar → ötelemeyi tek yerde tut: style'da
  (`y: '-50%'`) ya da translate dış kapta, hareket iç kapta (`TrustScene` mührü). v3'te tersi
  sorundu (motion `transform: none` bırakıp `hover:-translate-y-1`'i öldürüyordu; StatCard'ın
  CSS keyframe girişi o yüzden — kalabilir).
- Kaydırmaya bağlı `style` değerleri `MotionConfig reducedMotion`'dan etkilenmez. Style'ı HER
  ZAMAN ver, durağanlığı CSS kursun: `motion-reduce:transform-none!`, `motion-reduce:[clip-path:none]!`
  (v4'te `!` sona yazılır; `transform-none` `translate-*` sınıflarını sıfırlamaz)
  (Hero, Showcase, Scenes, DaySky). `still ? undefined : {…}` YAZMA: sunucu hareket
  tercihini bilmez, kaydırma-0 hâlini satır içi yazar ve hidrasyon bunu düzeltmez — vitrin
  kırpık/yatık donuyor, telefonda etiketlerin baş harfi kesiliyordu (Ekim 2026).
- Yeni tam ekran bölge → `RouteTransition` `zoneOf()`'a ekle, yoksa perde oynamaz. Panel içi
  tıklamada `preventDefault` ETMEZ, yalnız çizgiyi başlatır.
- Modal efekt bağımlılığına `onClose` koyma (her render yeni closure → odak ilk öğeye kaçar);
  ref'te tut, bağımlılık `[open]`.

**Kaydırma aralığı**
- `useTransform(scrollYProgress, aralık, …)` aralığı 0–1 DIŞINA taşmaz: motion bunu yerel
  kaydırma animasyonuna çevirir, tarayıcı `Offsets must be monotonically non-decreasing`
  fırlatır ve bütün sayfa hata ekranına düşer.

**Landing görüntüleri** — `scripts/capture-shots.mjs` çalışan uygulamadan çeker; yalnız
localhost ve `SHOTS_DEMO=1` ile. AYRI bir demo DB kullan (`db:seed` tüm tabloları siler),
gerçek danışan verisiyle ASLA çekme. Panel görünümü değişince yeniden çek.

## 11. Deploy

- Repo `github.com/ahmetakyapi/derinay` (private); `main`'e push → Vercel (`vercel.json`:
  `framework: nextjs`, `regions: ["fra1"]` — Neon eu-central-1'e yakın).
- Vercel env: `DATABASE_URL`, `AUTH_SECRET`, `APP_PASSWORD`, `NEXT_PUBLIC_APP_URL`
  (metadataBase). **AUTH_SECRET/APP_PASSWORD yoksa giriş çalışmaz.**
- Şema ve seed deploy'da çalışmaz; elle `db:push` (+ `db:check`).
- Commit dili **İngilizce**, sonunda `Co-Authored-By` satırı.

## 12. Ekosistem

Tema `~/dev-starter/knowledge/themes/ahmetakyapi.md` · hatalar `…/mistakes.md` · desenler `…/patterns.md`.
