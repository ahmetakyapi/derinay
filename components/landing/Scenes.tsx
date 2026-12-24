'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { m, useScroll, useTransform } from 'motion/react'
import { ArrowUpRight, DatabaseBackup, Eye, EyeOff, FolderLock, Lock } from 'lucide-react'
import { MakbuzTry } from '@/components/landing/MakbuzTry'
import { Shot } from '@/components/landing/Shot'
import { RevealText } from '@/components/motion/RevealText'
import { Reveal } from '@/components/motion/Reveal'
import { cn } from '@/lib/utils'

const H2 = 'font-display text-[clamp(2.3rem,5vw,4.4rem)] font-bold leading-[1.04] tracking-tighter text-slate-900 dark:text-white'

/** Kart kaydırmayla kendi hızında süzülür; DÖNMEZ (küçük metin bulanık rasterleşir) */
function Drift({ children, by, className }: { children: React.ReactNode; by: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [by, -by])
  return (
    <m.div ref={ref} style={{ y }} className={cn('motion-reduce:transform-none!', className)}>
      {children}
    </m.div>
  )
}

const CARD = 'overflow-hidden rounded-3xl shadow-2xl shadow-slate-900/12 ring-1 ring-slate-500/15 dark:shadow-black/50'

/**
 * Seans Defteri — bir danışanın yolu. Üstte ilk seanstan bugüne çizgi soldan
 * sağa açılır (kaydırmaya bağlı), altında o yolun üç okuması: ruh hali, ölçüm,
 * hedefler. Hepsi panelin gerçek kartı.
 */
export function NotebookScene() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 92%', 'start 35%'] })
  const clip = useTransform(scrollYProgress, [0, 1], ['inset(-10% 100% -20% -4%)', 'inset(-10% -4% -20% -4%)'])

  return (
    <section id="defter" className="relative z-10 scroll-mt-16 px-6 py-28 sm:px-10 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2 className={cn(H2, 'lg:col-span-7')}>
            <RevealText text="Danışanın Nereden Nereye Geldiğini Gör" stagger={0.05} />
          </h2>
          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="max-w-md text-[15.5px] leading-[1.75] text-slate-600 dark:text-slate-400">
              Her seansa not yazar, ruh halini işaretlersin. Haftalar geçtikçe bunlar tek bir çizgide birleşir; ilerlemeyi aklında tutmak zorunda kalmazsın.
            </p>
          </Reveal>
        </div>

        <div ref={ref} className="mt-14 sm:mt-20">
          <m.div style={{ clipPath: clip }} className="motion-reduce:[clip-path:none]!">
            {/* Telefonda çizgi okunur boyda kalır, yana kaydırılır */}
            <div tabIndex={0} role="group" aria-label="Seans Yolculuğu kartı, yana kaydırılabilir" className={cn(CARD, 'overflow-x-auto')}>
              <div className="min-w-184">
                <Shot name="kart-yolculuk" alt="Seans Yolculuğu: ilk seanstan bugüne her seans bir nokta, renkler o günün ruh halini gösterir" sizes="(min-width: 1280px) 1200px, (min-width: 768px) 92vw, 736px" />
              </div>
            </div>
          </m.div>
        </div>

        <div className="mt-5 grid items-start gap-5 sm:mt-8 sm:gap-8 md:grid-cols-12">
          <Drift by={26} className="md:col-span-7">
            <Reveal className={CARD}>
              <Shot name="kart-ruh-hali" alt="Ruh Hali Takibi: zorludan çok iyiye yükselen çizgi" sizes="(min-width: 1280px) 690px, (min-width: 768px) 55vw, 90vw" />
            </Reveal>
          </Drift>
          <Drift by={54} className="md:col-span-5 md:mt-16">
            <Reveal delay={0.1} className={CARD}>
              <Shot name="kart-hedefler" alt="Tedavi Hedefleri: iki hedeften biri tamamlandı" sizes="(min-width: 1280px) 480px, (min-width: 768px) 40vw, 90vw" />
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-sm text-[15px] leading-[1.7] text-slate-600 dark:text-slate-400">
                SOAP, ilk görüşme ve BDT şablonları hazır gelir. Yarım kalan not otomatik kaydedilir, sayfayı kapatsan bile kaybolmaz.
              </p>
            </Reveal>
          </Drift>
        </div>
      </div>
    </section>
  )
}

/** Finans — ziyaretçinin kendi rakamıyla yazılan makbuz */
export function FinanceScene() {
  return (
    <section id="finans" className="band-sand relative z-10 scroll-mt-16 px-6 py-28 sm:px-10 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 max-w-3xl sm:mb-20">
          <h2 className={H2}>
            <RevealText text="Hesabı Panel Yapsın" />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-5 max-w-xl text-[17px] leading-[1.7] text-slate-600 dark:text-slate-400">
              Seans ücretini yaz, gerisi kendiliğinden hesaplansın. İstersen burada dene.
            </p>
          </Reveal>
        </div>
        <MakbuzTry />
      </div>
    </section>
  )
}

const TRUST = [
  { icon: Lock, title: 'Şifreyle Açılır', body: 'Giriş yapılmadan danışan bilgilerine hiçbir şekilde ulaşılamaz.' },
  { icon: DatabaseBackup, title: 'Yedeği Sende Durur', body: 'Bütün verini tek dosya olarak indirir, gerektiğinde geri yüklersin. Yükleme yarım kalmaz: ya hepsi gelir ya hiçbiri.' },
  { icon: FolderLock, title: 'Belgeler Panele Yüklenmez', body: 'Onam formları ve raporlar kendi Google Drive ya da iCloud hesabında kalır, panel yalnız bağlantısını tutar.' },
] as const

/**
 * Güven — anlatmak yerine göstermek: gizlilik modu anahtarı burada çalışır.
 * İki görüntü de panelin aynı kartıdır; biri mod açıkken çekildi.
 */
export function TrustScene() {
  const [hidden, setHidden] = useState(false)
  const Icon = hidden ? EyeOff : Eye
  return (
    <section id="guven" className="relative z-10 scroll-mt-16 px-6 py-28 sm:px-10 sm:py-36">
      <div className="mx-auto grid max-w-7xl gap-x-20 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className={H2}>
            <RevealText text="Yanında Biri Varken de Rahat Ol" stagger={0.05} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-[15.5px] leading-[1.75] text-slate-600 dark:text-slate-400">
              Gizlilik modunu açtığında isimler, iletişim bilgileri ve tutarlar bulanıklaşır. Düğmeye dokunup dene.
            </p>
            <button
              type="button"
              role="switch"
              aria-checked={hidden}
              onClick={() => setHidden((v) => !v)}
              className="mt-7 inline-flex min-h-14 items-center gap-3.5 rounded-2xl border border-slate-500/20 bg-[rgb(var(--paper))] px-4 text-[15px] font-semibold text-slate-800 shadow-lg shadow-slate-900/5 transition-transform duration-200 active:scale-[0.98] dark:text-slate-100"
            >
              <Icon aria-hidden className="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
              Gizlilik Modu
              <span aria-hidden className={cn('relative h-7 w-12 rounded-full transition-colors duration-300', hidden ? 'bg-indigo-600' : 'bg-slate-500/30')}>
                <span className={cn('absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]', hidden && 'translate-x-5')} />
              </span>
            </button>
          </Reveal>
        </div>

        <Drift by={34} className="lg:col-span-6">
          <div className={cn(CARD, 'relative mx-auto max-w-xl')}>
            <Shot name="kart-bugun" alt="Bugünün seansları, isimler görünür" sizes="(min-width: 640px) 576px, 90vw" />
            <div aria-hidden={!hidden} className={cn('absolute inset-0 transition-opacity duration-500', hidden ? 'opacity-100' : 'opacity-0')}>
              <Shot name="kart-bugun-gizli" alt="Aynı liste, isimler bulanık" sizes="(min-width: 640px) 576px, 90vw" />
            </div>
          </div>
        </Drift>

        <dl className="grid gap-x-10 gap-y-8 border-t border-slate-500/20 pt-10 md:grid-cols-3 lg:col-span-12">
          {TRUST.map((t, i) => (
            <Reveal key={t.title} delay={i * 0.08}>
              <dt className="flex items-center gap-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                <t.icon aria-hidden className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                {t.title}
              </dt>
              <dd className="mt-2.5 text-[15px] leading-[1.7] text-slate-600 dark:text-slate-400">{t.body}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

const NIGHT_STARS: readonly (readonly [number, number, number])[] = [
  [5, 22, 2], [11, 40, 1.5], [18, 15, 1.5], [26, 32, 2], [33, 12, 1.5], [41, 24, 1.5], [59, 14, 2], [66, 34, 1.5], [72, 18, 1.5], [80, 44, 2], [88, 20, 1.5], [94, 36, 2], [48, 38, 1.5],
]

/**
 * Kapanış — kahramanda batan güneşin gecesi. Ay doğar, su sakindir, tek çağrı
 * ortada durur; zemin altlıkla aynı renkte biter, arada sınır yoktur.
 */
export function Closing() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const moon = useTransform(scrollYProgress, [0.15, 1], ['55%', '0%'])
  const hills = useTransform(scrollYProgress, [0, 1], ['30%', '0%'])
  return (
    <section ref={ref} className="dark relative z-10 flex min-h-[47rem] flex-col overflow-hidden bg-linear-to-b from-indigo-950 via-indigo-900 to-indigo-700 px-6 pt-36 text-center text-(--ink) sm:min-h-[62rem] sm:pt-44">
      <div aria-hidden className="absolute inset-x-0 top-0 h-2/3">
        {NIGHT_STARS.map(([x, y, r], n) => (
          <span
            key={n}
            className="absolute animate-[twinkle_4s_ease-in-out_infinite] rounded-full bg-amber-100"
            style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, animationDelay: `${n * -0.7}s` }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-4xl">
        <h2 className="font-display text-[clamp(2.2rem,7.6vw,6.6rem)] font-bold leading-[1.02] tracking-[-0.06em] text-slate-50">
          <RevealText text="Düzenini Kurmaya" />
          <br />
          <RevealText text="Bugün Başla" delay={0.12} className="text-amber-200" />
        </h2>
        <Reveal delay={0.2}>
          <p className="mx-auto mt-6 max-w-md text-[17px] leading-[1.65] text-slate-200">
            İlk danışanını ekle, ilk seansını planla. Gerisi kendiliğinden yerine oturur.
          </p>
          <Link
            href="/login"
            className="group mt-9 inline-flex min-h-14 items-center gap-3 rounded-full bg-amber-200 py-2 pl-7 pr-3 text-[15px] font-semibold text-slate-950 shadow-2xl shadow-black/30 transition-[transform,background-color] duration-300 hover:bg-amber-100 active:scale-[0.97]"
          >
            Giriş Yap
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/10">
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
            </span>
          </Link>
        </Reveal>
      </div>

      {/* Manzara: ay, tepeler, su */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[36%]">
        <m.div style={{ y: moon }} className="absolute inset-x-0 top-0 flex justify-center motion-reduce:transform-none!">
          <span className="horizon-moon h-24 w-24 rounded-full sm:h-32 sm:w-32" />
        </m.div>
        <m.svg style={{ y: hills }} viewBox="0 0 1600 240" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[34%] h-[58%] w-full text-indigo-950 motion-reduce:transform-none!">
          <path fill="currentColor" opacity="0.35" d="M0 240V112C140 60 260 70 400 110C540 150 640 176 800 170C960 164 1050 120 1190 84C1330 48 1480 74 1600 110V240Z" />
          <path fill="currentColor" opacity="0.65" d="M0 240V160C180 116 330 150 520 190C680 220 900 224 1080 190C1270 154 1430 130 1600 164V240Z" />
        </m.svg>
        <div className="absolute inset-x-0 bottom-0 h-[35%] bg-linear-to-b from-indigo-900 to-indigo-950">
          <div className="absolute left-1/2 top-0 h-full w-64 -translate-x-1/2">
            {[88, 64, 78, 46, 58, 30].map((w, n) => (
              <span
                key={n}
                className="water-glint absolute left-1/2 h-[2px] rounded-full bg-amber-100/50"
                style={{ top: `${8 + n * 15}%`, width: `${w}%`, marginLeft: `${-w / 2}%`, animationDelay: `${n * -0.9}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
