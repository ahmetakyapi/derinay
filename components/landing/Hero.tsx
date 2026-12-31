'use client'

import { useRef } from 'react'
import { preload } from 'react-dom'
import Link from 'next/link'
import {
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import {
  ArrowDown,
  ArrowUpRight,
  CalendarRange,
  DatabaseBackup,
  EyeOff,
  FileText,
  Lock,
  StickyNote,
  Users,
} from 'lucide-react'
import { BrushSweep } from '@/components/brand/Brush'
import { BloomArt } from '@/components/art/BloomArt'
import { RevealText } from '@/components/motion/RevealText'
import { Magnetic } from '@/components/motion/Magnetic'
import { useIntroDone } from '@/components/motion/intro'
import { EASE_IN_OUT, EASE_OUT_EXPO } from '@/lib/variants'

/**
 * Kahraman — iki sütun: solda manşet, sağda "galeri penceresi".
 *
 * NEDEN BÖYLE (Ekim 2026, ikinci tur): ekranı dolduran tek blok manşet
 * satırları birbirine yapıştırıyordu (leading 0.9, "ğ" kuyruğu alt satıra
 * değiyordu) ve sayfada görsel bir şey yoktu. Şimdi:
 *  - Manşet ÜÇ AYRI SATIR, satır aralığı 1.06 + satırlar arası pay; punto
 *    ekranı doldurmuyor, okunuyor.
 *  - Sağda kemerli pencere: koyu çam gökyüzü, ufka inen altın güneş, suda
 *    yansıyan çizgiler ve kendi kendine çizilen orkide — "kafanı dinlendir"
 *    vaadinin resmi. Etrafında panelin gerçek bölümlerini adlandıran cam
 *    çipler süzülür; uydurma rakam/isim YOK (bkz. CLAUDE.md §10, "Sahte ekran görüntüsü borcu").
 *  - Fare pencerenin üstünde gezinince katmanlar farklı derinlikte kayar.
 *
 * Metin kuralı: başlık, alt başlık ve düğmeler Title Case (sahibinin isteği).
 */

const CHIPS = [
  { icon: CalendarRange, label: 'Ajanda', pos: 'left-[-12%] top-[12%] sm:left-[-14%]', depth: 26, float: 'animate-float' },
  { icon: StickyNote, label: 'Seans Defteri', pos: 'right-[-14%] top-[46%] sm:right-[-16%] sm:top-[34%]', depth: 40, float: 'animate-float-slow' },
  // Telefonda yalnız ilk ikisi: dört çip dar pencerenin üstünü kapatıyordu
  { icon: Users, label: 'Danışan Dosyası', pos: 'hidden sm:block left-[-18%] top-[58%]', depth: 34, float: 'animate-float-slow' },
  { icon: FileText, label: 'Makbuz & Vergi', pos: 'hidden sm:block right-[-12%] bottom-[10%]', depth: 22, float: 'animate-float' },
] as const

/** Yıldızlar: [x%, y%, çap px] — elle yerleştirildi, orkidenin üstüne düşmez */
const STARS: readonly (readonly [number, number, number])[] = [
  [18, 14, 2], [34, 8, 1.5], [52, 18, 2], [66, 10, 1.5], [78, 22, 2.5], [86, 12, 1.5], [44, 30, 1.5], [26, 26, 1.5], [72, 34, 1.5],
]

const TRUST = [
  { icon: Lock, label: 'Şifreyle Korunur' },
  { icon: EyeOff, label: 'Gizlilik Modu' },
  { icon: DatabaseBackup, label: 'Tam Yedek' },
] as const

function useDepth(mx: MotionValue<number>, my: MotionValue<number>, depth: number) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth)
  return { x, y }
}

function Chip({
  chip,
  i,
  play,
  mx,
  my,
}: {
  chip: (typeof CHIPS)[number]
  i: number
  play: boolean
  mx: MotionValue<number>
  my: MotionValue<number>
}) {
  const { x, y } = useDepth(mx, my, chip.depth)
  const Icon = chip.icon
  return (
    <m.div style={{ x, y }} className={`absolute z-20 ${chip.pos}`}>
      <m.div
        data-enter
        initial={{ opacity: 0, scale: 0.7, y: 24 }}
        animate={play ? { opacity: 1, scale: 1, y: 0 } : undefined}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 1.1 + i * 0.12 }}
      >
        <div
          className={`glass glass-static flex items-center gap-2.5 rounded-2xl py-2.5 pl-2.5 pr-4 shadow-xl shadow-slate-900/10 motion-reduce:animate-none ${chip.float}`}
          style={{ animationDelay: `${i * -1.7}s` }}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Icon className="h-4 w-4" />
          </span>
          <span className="whitespace-nowrap text-[13px] font-semibold text-slate-800 dark:text-slate-100">
            {chip.label}
          </span>
        </div>
      </m.div>
    </m.div>
  )
}

/** Kemerli pencere: çam gökyüzü, inen altın güneş, ufuk çizgileri, orkide */
function GalleryWindow({ play, progress }: { play: boolean; progress: MotionValue<number> }) {
  const still = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.6 })
  const my = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.6 })
  const sun = useDepth(mx, my, 14)
  const bloom = useDepth(mx, my, -10)
  // Kaydırdıkça gün batar: güneş suya iner (su katmanı onu yutar), gök
  // gecenin rengine döner, yıldızlar yanar, suya düşen ışık sütunu uzar.
  // Stil her zaman verilir; hareket azaltmada durağanlık CSS'ten.
  const sunset = useTransform(progress, [0, 0.85], ['0%', '24%'])
  const dusk = useTransform(progress, [0.05, 0.6], [0, 0.8])
  const glow = useTransform(progress, [0, 0.6], [1, 0.25])
  const stars = useTransform(progress, [0.15, 0.6], [0, 1])
  const column = useTransform(progress, [0, 0.7], [0.35, 1])

  const onMove = (e: React.PointerEvent) => {
    if (still || e.pointerType !== 'mouse' || !box.current) return
    const r = box.current.getBoundingClientRect()
    rawX.set((e.clientX - r.left) / r.width - 0.5)
    rawY.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <div
      ref={box}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="relative mx-auto aspect-4/5 w-full max-w-76 sm:max-w-100 lg:max-w-[30rem]"
    >
      {/* Pencerenin arkasındaki altın hâle */}
      <m.div
        aria-hidden
        data-enter
        initial={{ opacity: 0, scale: 0.8 }}
        animate={play ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.5 }}
        className="absolute inset-[-12%] bg-[radial-gradient(closest-side,rgba(var(--gold),0.22),transparent)]"
      />

      {/* Kemer — aşağıdan yukarı perde gibi açılır */}
      <m.div
        data-enter
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        // Son hâl EKSİ paylı: inset(0) gölgeyi köşeli kesip pencerenin altında kare iz bırakıyordu
        animate={play ? { clipPath: 'inset(-10% -20% -30% -20%)' } : undefined}
        transition={{ duration: 1.4, ease: EASE_IN_OUT, delay: 0.35 }}
        /* Kemer yarıçapı ÖLÇÜYLE: rounded-t-full (9999px) yazınca tarayıcı tüm köşeleri
           orantılı küçültüyor ve alt köşeler kare kalıyordu. Kutu 4:5 → yatay %50, dikey %40. */
        className="dark absolute inset-0 overflow-hidden rounded-b-[2.5rem] rounded-t-[50%_40%] bg-linear-to-b from-indigo-700 via-indigo-900 to-indigo-950 shadow-2xl shadow-indigo-950/30 ring-1 ring-white/10"
      >
        {/* Gökyüzü ışığı — gün batarken söner */}
        <m.div
          style={{ opacity: glow }}
          className="absolute inset-x-0 bottom-[30%] h-1/2 bg-[radial-gradient(60%_60%_at_50%_100%,rgba(var(--gold),0.35),transparent)] motion-reduce:opacity-100!"
        />
        {/* Gece — gök koyulaşır, yıldızlar yanar */}
        <m.div style={{ opacity: dusk }} className="absolute inset-0 bg-linear-to-b from-slate-950 via-indigo-950/80 to-transparent motion-reduce:opacity-0!" />
        <m.div style={{ opacity: stars }} className="absolute inset-x-0 top-0 h-[60%] motion-reduce:opacity-0!">
          {STARS.map(([x, y, r], n) => (
            <span
              key={n}
              className="absolute animate-[twinkle_3.6s_ease-in-out_infinite] rounded-full bg-amber-100 motion-reduce:animate-none"
              style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, animationDelay: `${n * -0.7}s` }}
            />
          ))}
        </m.div>

        {/* Güneş — açılışta ufka iner, kaydırınca suya batar */}
        <m.div style={{ y: sunset }} className="absolute inset-0 motion-reduce:transform-none!">
        <m.div style={sun} className="absolute inset-0">
          <m.div
            data-enter
            initial={{ y: '-60%', opacity: 0 }}
            animate={play ? { y: '0%', opacity: 1 } : undefined}
            transition={{ duration: 2.2, ease: EASE_OUT_EXPO, delay: 0.7 }}
            className="absolute left-[29%] top-[44%] h-[34%] w-[42%] rounded-full bg-linear-to-b from-amber-200 via-amber-400 to-amber-600 shadow-[0_0_80px_rgba(var(--gold),0.55)]"
          />
        </m.div>
        </m.div>

        {/* Bulutlar ve kuşlar: yavaş, sessiz; ışık alan kenarları altın */}
        <div aria-hidden className="absolute inset-x-0 top-[24%] h-[26%]">
          <span className="cloud absolute left-[-6%] top-[8%] h-[16%] w-[52%] rounded-full bg-linear-to-b from-amber-100/45 to-transparent blur-md" />
          <span className="cloud absolute right-[-10%] top-[46%] h-[13%] w-[58%] rounded-full bg-linear-to-b from-amber-100/35 to-transparent blur-md [animation-delay:-9s]" />
        </div>
        <svg aria-hidden viewBox="0 0 60 24" className="birds absolute left-[56%] top-[26%] w-[18%] text-amber-50/80" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
          <path d="M2 12q4-6 8 0q4-6 8 0M26 5q3-4.5 6 0q3-4.5 6 0M42 16q3-4.5 6 0q3-4.5 6 0" />
        </svg>
        {/* Uzak tepeler — güneş arkalarına iner */}
        <svg aria-hidden viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-x-0 top-[51%] h-[15.4%] w-full text-indigo-950">
          <path fill="currentColor" opacity="0.32" d="M0 100V46C46 18 92 22 132 48C172 74 214 78 252 56C292 32 346 14 400 40V100Z" />
          <path fill="currentColor" opacity="0.6" d="M0 100V74C60 54 112 66 168 84C220 98 268 92 312 76C346 64 374 62 400 70V100Z" />
        </svg>

        {/* Su — ufuk ve yansıma çizgileri */}
        <div className="absolute inset-x-0 bottom-0 top-[66%] bg-linear-to-b from-indigo-950/90 to-indigo-950">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <m.span
              key={n}
              aria-hidden
              data-enter
              initial={{ scaleX: 0, opacity: 0 }}
              animate={play ? { scaleX: 1, opacity: 1 } : undefined}
              transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 1.2 + n * 0.08 }}
              // Yatay ortalama `left` ile: Framer'ın scaleX transform'u translate sınıfını ezerdi
              style={{ top: `${10 + n * 14}%`, width: `${46 - n * 6}%`, left: `${27 + n * 3}%` }}
              className="absolute h-[2px]"
            >
              <span className="water-glint block h-full rounded-full bg-amber-300/60" style={{ animationDelay: `${n * -0.8}s` }} />
            </m.span>
          ))}
        </div>
        {/* Suya düşen ışık sütunu — güneş battıkça uzar */}
        <m.div
          style={{ scaleY: column }}
          className="absolute left-[38%] top-[66%] h-[32%] w-[24%] origin-top bg-[radial-gradient(50%_100%_at_50%_0%,rgba(var(--gold),0.42),transparent)] motion-reduce:transform-none!"
        />
        <div className="absolute inset-x-0 top-[66%] h-px bg-amber-200/60" />

        {/* Orkide — kendi kendine çizilir */}
        <m.div style={bloom} className="absolute bottom-[6%] left-[6%] h-[62%] w-[42%]">
          {play && <BloomArt tone="night" className="h-full w-full" delay={1} />}
        </m.div>
      </m.div>


      {CHIPS.map((c, i) => (
        <Chip key={c.label} chip={c} i={i} play={play} mx={mx} my={my} />
      ))}
    </div>
  )
}

export function Hero() {
  // Manşet vurgusunun 2 KB'lık fontu LCP başlığıyla aynı anda insin
  preload('/fonts/fraunces-dinlendir.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  const play = useIntroDone()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const artY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section
      ref={ref}
      className="relative z-10 flex min-h-svh items-center px-6 pb-20 pt-[calc(7rem+env(safe-area-inset-top))] sm:px-10 lg:pb-16"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-x-12 gap-y-20 lg:grid-cols-[1.15fr_1fr]">
        {/* ── Metin ─────────────────────────────────────────────── */}
        {/* Hareket azaltmada durağanlık CSS'ten (bkz. Showcase.tsx notu) */}
        <m.div style={{ y: textY, opacity: fade }} className="motion-reduce:transform-none! motion-reduce:opacity-100!">
          {/* Manşetin üstündeki "Psikologlar İçin…" hap etiketi KALDIRILDI
              (Ekim 2026): başlık üstü künye/eyebrow yok kuralı. Kime hitap
              ettiği bilgisi kaybolmadı, alt başlığın ilk cümlesine indi. Hapın
              sonsuz `animate-ping` döngüsü de onunla gitti. */}
          {/* İki satır, üç ses: kalın grotesk komut, ince soluk "Kafanı", serif
              italik çam rengi vurgu. Tek ailede dört satırlık blok tekdüze ve
              ağır duruyordu; ağırlık + yüz karşıtlığı manşeti zenginleştirir. */}
          {/* HER EKRANDA TAM İKİ SATIR. Satırlar `whitespace-nowrap` ve
              `text-wrap: wrap` (global balance kuralı kahramana uygulanmaz);
              punto sütuna sığacak şekilde vw ile ölçeklenir: en uzun satır
              ≈7em → telefonda (100vw-48px)/7, lg'de sütun genişliği/7. */}
          <h1 className="font-display text-[clamp(2.2rem,10.5vw,5.25rem)] leading-[1.08] text-slate-900 text-wrap dark:text-white lg:text-[clamp(3rem,5.6vw,5.25rem)]">
            <span className="block whitespace-nowrap font-extrabold tracking-[-0.055em]">
              <RevealText text="İşini Düzenle," cssDelay={0.15} stagger={0.08} duration={1.1} />
            </span>
            <span className="mt-[0.06em] block whitespace-nowrap">
              <RevealText
                text="Kafanı"
                cssDelay={0.3}
                duration={1.1}
                className="font-normal tracking-tighter text-slate-500 dark:text-slate-400"
              />{' '}
              <span className="relative inline-block">
                <m.span
                  aria-hidden
                  data-enter
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: play ? 1 : 0 }}
                  transition={{ duration: 1, ease: EASE_IN_OUT, delay: 1.05 }}
                  /* Fırça serifin taban çizgisinin hemen altını yalar */
                  className="pointer-events-none absolute inset-x-[-3%] bottom-[-0.02em] top-[0.7em] origin-left text-amber-500"
                >
                  <BrushSweep className="h-full w-full" />
                </m.span>
                <RevealText
                  text="Dinlendir"
                  cssDelay={0.42}
                  duration={1.1}
                  // İtalik çıkıntı kelime maskesinde kesilmesin: pay içteki kelimeye
                  wordClassName={() => 'pr-[0.1em]'}
                  className="relative font-serif text-[1.08em] font-normal italic tracking-[-0.02em] text-indigo-700 [font-variation-settings:'SOFT'_100] dark:text-indigo-300"
                />
              </span>
            </span>
          </h1>

          {/* Paragraf, düğmeler ve güven satırı da CSS ile girer (perdenin
              zaman çizelgesine bağlı). Paragraf telefonda LCP öğesi: opaklığı
              0'dan BAŞLAMAZ (Chrome opacity 0 öğeyi LCP saymaz, fade bitene
              dek LCP 4,9 sn'ye uzuyordu), yalnız yukarı kayar — `.hero-in-lcp`. */}
          <p
            style={{ '--d': '0.75s' } as React.CSSProperties}
            className="hero-in-lcp mt-8 max-w-136 text-[1.125rem] text-wrap font-medium leading-[1.6] text-slate-600 dark:text-slate-300 sm:text-[1.25rem]"
          >
            <span className="text-slate-900 dark:text-white">Psikologlar İçin Danışan ve Finans Takibi.</span>{' '}
            Danışanların, Randevuların, Seans Notların ve Gelirlerin Tek Bir Yerde.
          </p>

          <div
            style={{ '--d': '0.9s' } as React.CSSProperties}
            className="hero-in mt-10 flex flex-wrap items-center gap-x-2 gap-y-4 sm:gap-4"
          >
            <Magnetic strength={0.25}>
              <Link
                href="/login"
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-indigo-600 py-4 pl-6 pr-4 sm:pl-7 sm:pr-5 text-[15px] font-semibold text-white shadow-xl shadow-indigo-600/25"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-slate-900 transition-transform duration-600 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-y-100 dark:bg-amber-500"
                />
                <span className="roll relative">
                  <span data-t="Panele Giriş Yap">Panele Giriş Yap</span>
                </span>
                <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                </span>
              </Link>
            </Magnetic>
            <a
              href="#panel"
              className="group inline-flex items-center gap-2.5 rounded-full px-2 py-4 text-[15px] font-semibold sm:px-3 text-slate-700 dark:text-slate-200"
            >
              <span className="roll">
                <span data-t="Neler Var">Neler Var</span>
              </span>
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-slate-500/30">
                <ArrowDown className="h-3.5 w-3.5 animate-[nudge_2.2s_ease-in-out_infinite]" />
              </span>
            </a>
          </div>

          <ul
            style={{ '--d': '1.2s' } as React.CSSProperties}
            className="hero-in mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-slate-500/15 pt-6"
          >
            {TRUST.map((t) => (
              <li key={t.label} className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                <t.icon className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
                {t.label}
              </li>
            ))}
          </ul>
        </m.div>

        {/* ── Görsel ────────────────────────────────────────────── */}
        <m.div style={{ y: artY }} className="px-10 pb-10 motion-reduce:transform-none! sm:px-16 lg:px-8">
          <GalleryWindow play={play} progress={scrollYProgress} />
        </m.div>
      </div>
    </section>
  )
}
