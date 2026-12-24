'use client'

import { useRef, useState } from 'react'
import { m, useMotionTemplate, useScroll, useTransform } from 'motion/react'
import { CalendarRange, FolderOpen, LayoutDashboard, PieChart } from 'lucide-react'
import { RevealText } from '@/components/motion/RevealText'
import { Shot } from '@/components/landing/Shot'
import { cn } from '@/lib/utils'

/**
 * Vitrin — "gece galerisi" adası, içinde panelin GERÇEK ekranları.
 *
 * Çam zemin kaydırdıkça kenarlardan genişleyip ekranı doldurur, ekran yatık
 * hâlden (rotateX) düzleşir. Sekmeler dört ekran arasında geçer; sağ altta
 * aynı panelin telefondaki koyu hâli durur, ziyaretçi iki temayı da görür.
 *
 * Eski "12 / 3 / 1" sayaç şeridi kaldırıldı: 0'dan sayan rakam kimseye bir şey
 * anlatmıyordu, ürünün kendisi anlatıyor.
 *
 * Hareket azaltma: kaydırmaya bağlı stil HER ZAMAN verilir, durağanlık CSS'ten
 * gelir (`motion-reduce:transform-none!` vb.). `still ? undefined : {…}` deseni
 * sunucuyla istemciyi ayırıyordu: sunucu tercihi bilemez, kaydırma-0 hâlini
 * satır içi yazar ve hidrasyon bunu düzeltmez.
 */
const SCREENS = [
  { shot: 'genel', icon: LayoutDashboard, tab: 'Genel Bakış', line: 'Sırada kim var, neler bekliyor, ay nasıl gidiyor. Güne bu ekranla başlarsın.', alt: 'Genel Bakış ekranı: sıradaki seans, bugünün programı ve hatırlatmalar' },
  { shot: 'ajanda', icon: CalendarRange, tab: 'Ajanda', line: 'Haftan tek bakışta. Seansı sürükleyip taşırsın, çakışma olursa panel uyarır.', alt: 'Ajanda ekranı: haftalık takvimde seanslar' },
  { shot: 'danisan', icon: FolderOpen, tab: 'Danışan Dosyası', line: 'İlk seanstan bugüne bütün süreç: seanslar, notlar, hedefler ve ödemeler.', alt: 'Danışan dosyası: iletişim bilgileri, seans yolculuğu ve seans paketi' },
  { shot: 'analiz', icon: PieChart, tab: 'Analiz', line: 'Yılın geliri, gideri ve en iyi ayın. Muhasebecine göndereceğin rapor da burada.', alt: 'Analiz ekranı: on iki aylık gelir ve gider grafiği' },
] as const

export function Showcase() {
  const ref = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  // Seçili olmayan ekranların görseli, vitrin gerçekten görününce iner
  const [warm, setWarm] = useState(false)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const inset = useTransform(scrollYProgress, [0, 1], [6, 0])
  const radius = useTransform(scrollYProgress, [0, 1], [56, 0])
  const clip = useMotionTemplate`inset(0% ${inset}% 0% ${inset}% round ${radius}px)`

  const { scrollYProgress: rise } = useScroll({ target: stage, offset: ['start end', 'start 25%'] })
  const scale = useTransform(rise, [0, 1], [0.88, 1])
  const rotateX = useTransform(rise, [0, 1], [22, 0])
  const { scrollYProgress: pass } = useScroll({ target: stage, offset: ['start end', 'end start'] })
  const phoneY = useTransform(pass, [0, 1], [90, -70])

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const n = (active + step + SCREENS.length) % SCREENS.length
    setActive(n)
    tabs.current[n]?.focus()
  }

  return (
    <section ref={ref} aria-label="Panelden ekranlar" className="dark relative z-10 text-(--ink)">
      <m.div style={{ clipPath: clip }} className="relative overflow-hidden bg-indigo-950 motion-reduce:[clip-path:none]!">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-144 w-240 -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(var(--pine-soft),0.28),transparent)]" />
          <div className="absolute -bottom-40 right-0 h-160 w-160 bg-[radial-gradient(closest-side,rgba(var(--gold),0.16),transparent)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-24 sm:px-10 sm:pb-32 sm:pt-32">
          <div className="grid items-end gap-x-10 gap-y-6 md:grid-cols-12">
            <h2 className="font-display text-[clamp(2.4rem,6vw,5.2rem)] font-bold leading-[1.02] tracking-[-0.055em] text-slate-50 md:col-span-7">
              <RevealText text="Bütün İşin" />
              <br />
              <RevealText text="Tek Ekranda" delay={0.12} className="text-slate-400" />
            </h2>
            <p aria-live="polite" className="min-h-14 max-w-sm text-[15.5px] leading-[1.7] text-slate-300 md:col-span-5 md:justify-self-end">
              {SCREENS[active].line}
            </p>
          </div>

          <div role="tablist" aria-label="Ekran seç" onKeyDown={onKey} className="-mx-6 mt-10 flex gap-1.5 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-14 sm:px-0">
            {SCREENS.map((s, i) => (
              <button
                key={s.shot}
                ref={(el) => { tabs.current[i] = el }}
                type="button"
                role="tab"
                id={`ekran-${s.shot}`}
                aria-selected={i === active}
                aria-controls="ekran-sahnesi"
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  'relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-300',
                  i === active ? 'text-slate-950' : 'text-slate-300 hover:text-white',
                )}
              >
                {i === active && <m.span layoutId="ekran-secili" transition={{ type: 'spring', stiffness: 380, damping: 34 }} className="absolute inset-0 rounded-full bg-amber-200" />}
                <s.icon aria-hidden className="relative h-4 w-4" />
                <span className="relative">{s.tab}</span>
              </button>
            ))}
          </div>

          <div ref={stage} className="relative mt-6 perspective-[1800px]">
            <m.figure onViewportEnter={() => setWarm(true)} viewport={{ once: true, amount: 0.1 }} style={{ scale, rotateX, transformOrigin: 'center top' }} className="m-0 motion-reduce:transform-none!">
              <div
                id="ekran-sahnesi"
                role="tabpanel"
                aria-labelledby={`ekran-${SCREENS[active].shot}`}
                /* Telefonda bütün masaüstü ekranı okunmaz küçüklükteydi: kenar çubuğu
                   dışarıda kalacak şekilde yakın plan gösterilir. */
                className="relative aspect-4/5 overflow-hidden rounded-2xl bg-slate-50/5 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.75)] ring-1 ring-white/15 sm:aspect-16/10 sm:rounded-3xl"
              >
                {SCREENS.map((s, i) => (
                  <div
                    key={s.shot}
                    aria-hidden={i !== active}
                    className={cn(
                      'absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      i === active ? 'opacity-100' : 'scale-[1.025] opacity-0',
                    )}
                  >
                    {(warm || i === active) && (
                      <Shot name={s.shot} theme="light" alt={s.alt} sizes="(min-width: 1280px) 1200px, (min-width: 640px) 92vw, 175vw" className="h-full object-cover object-[38%_0]" />
                    )}
                  </div>
                ))}
              </div>
            </m.figure>

            <m.div style={{ y: phoneY }} className="absolute -bottom-14 right-4 w-[36%] max-w-56 motion-reduce:transform-none! sm:-right-2 sm:w-[19%] lg:-right-8">
              <div className="overflow-hidden rounded-[1.6rem] border-[5px] border-slate-950 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/20 sm:rounded-[2rem]">
                <Shot name="telefon" theme="dark" alt="Aynı panelin telefondaki koyu görünümü" sizes="(min-width: 640px) 224px, 36vw" />
              </div>
            </m.div>
          </div>
          <p className="mt-5 max-w-[55%] text-[13px] text-slate-400">Panelin gerçek ekranları, örnek veriyle.</p>
        </div>
      </m.div>
    </section>
  )
}
