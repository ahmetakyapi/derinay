'use client'

import { useState } from 'react'
import { m } from 'motion/react'
import { Users, CalendarRange, StickyNote, FileText, Wallet, PieChart } from 'lucide-react'
import { RevealText } from '@/components/motion/RevealText'
import { Reveal } from '@/components/motion/Reveal'
import { Shot } from '@/components/landing/Shot'
import { lineDraw } from '@/lib/variants'
import { cn } from '@/lib/utils'

/**
 * Panelin içindekiler: solda satırlar, sağda o satırın GERÇEK ekranı.
 *
 * Satır üzerine gelince, odaklanınca ya da dokununca pencere o ekrana geçer.
 * Telefonda yan pencere yoktur; seçili satır kendi ekranını altında açar
 * (akordiyon). Pencere masaüstünde yapışkandır.
 */
const ITEMS = [
  { shot: 'dizin-danisan', icon: Users, title: 'Danışan Dosyası', body: 'İletişim bilgileri, seans ücreti, onam formu ve tüm geçmiş tek sayfada.' },
  { shot: 'dizin-ajanda', icon: CalendarRange, title: 'Ajanda', body: 'Haftalık takvim. Seansı sürükleyip taşı; çakışma olursa panel uyarır.' },
  { shot: 'dizin-defter', icon: StickyNote, title: 'Seans Defteri', body: 'Her seansa not ekle, ruh halini işaretle; zamanla gidişatı grafikte gör.' },
  { shot: 'dizin-gelir', icon: Wallet, title: 'Gelir & Gider', body: 'Gelir ve giderlerini kategoriye göre tut; kira gibi sabit ödemeler tek tıkla sonraki aya geçer.' },
  { shot: 'dizin-makbuz', icon: FileText, title: 'Makbuzlar', body: 'Serbest meslek makbuzunu tek ekranda hazırla; makbuz numarası otomatik ilerler.' },
  { shot: 'dizin-analiz', icon: PieChart, title: 'Analiz & Rapor', body: 'Yıl boyu gelir ve gider grafiği, muhasebecine gönderebileceğin hazır rapor.' },
] as const

export function CapabilityIndex() {
  const [active, setActive] = useState(0)
  // Seçili olmayan ekranların görseli, liste gerçekten görününce iner
  const [warm, setWarm] = useState(false)

  return (
    <section id="panel" className="relative z-10 scroll-mt-24 px-6 py-28 sm:px-10 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2 className="font-display text-[clamp(2.3rem,4.8vw,4.2rem)] font-bold leading-[1.04] tracking-tighter text-slate-900 dark:text-white lg:col-span-7">
            <RevealText text="İşin İçin Gereken Her Şey Burada" stagger={0.05} />
          </h2>
          <Reveal delay={0.2} className="lg:col-span-5">
            <p className="max-w-md text-[15.5px] leading-[1.75] text-slate-600 dark:text-slate-400">
              Ayrı defterler, tablolar ve klasörler yerine tek panel. Bir seansı bitirdiğinde takvim ve danışan dosyası kendiliğinden güncellenir.
            </p>
          </Reveal>
        </div>

        <m.div onViewportEnter={() => setWarm(true)} viewport={{ once: true }} className="mt-14 lg:mt-20 lg:grid lg:grid-cols-12 lg:gap-x-16">
          <ul className="lg:col-span-5">
            {ITEMS.map((c, i) => {
              const on = i === active
              return (
                <li key={c.title} className="relative">
                  <m.span
                    aria-hidden
                    variants={lineDraw}
                    data-enter
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                    className="absolute inset-x-0 top-0 h-px origin-left bg-slate-500/20"
                  />
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setActive(i)}
                    onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive(i)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                    className="group flex w-full items-start gap-4 rounded-xl py-6 text-left"
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-500',
                        on ? 'bg-indigo-600 text-white' : 'bg-slate-500/8 text-slate-500 dark:text-slate-400',
                      )}
                    >
                      <c.icon aria-hidden className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          'block font-display text-[1.5rem] font-bold leading-[1.15] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:text-[1.75rem]',
                          on ? 'text-slate-900 dark:text-white' : 'text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200',
                        )}
                      >
                        {c.title}
                      </span>
                      <span className={cn('grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]', on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                        <span className="block overflow-hidden">
                          <span className="block pt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">{c.body}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                  {/* Telefon: ekran satırın altında açılır */}
                  <div className={cn('grid transition-[grid-template-rows] duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden', on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                    <div className="overflow-hidden">
                      <div className="mb-7 overflow-hidden rounded-2xl border border-slate-500/15">
                        {(warm || on) && <Shot name={c.shot} alt={on ? `${c.title} ekranı` : ''} sizes="92vw" />}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-28">
              <Reveal variant="scale">
                <div className="relative">
                  {/* Pencerenin arkasındaki suluboya ışığı */}
                  <div aria-hidden className="absolute -inset-10 bg-[radial-gradient(closest-side,rgba(var(--gold),0.22),transparent)]" />
                  <div className="relative aspect-5/4 overflow-hidden rounded-3xl shadow-2xl shadow-slate-900/15 ring-1 ring-slate-500/15 dark:shadow-black/50">
                    {ITEMS.map((c, i) => (
                      <div
                        key={c.shot}
                        aria-hidden={i !== active}
                        className={cn(
                          'absolute inset-0 transition-[clip-path,opacity] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none',
                          // Geçilen ekranlar yukarıda, sıradaki aşağıdan açılır
                          i === active ? 'z-10 [clip-path:inset(0_0_0_0)]' : i < active ? '[clip-path:inset(0_0_0_0)]' : 'z-20 [clip-path:inset(100%_0_0_0)]',
                        )}
                      >
                        {(warm || i === active) && <Shot name={c.shot} alt={`${c.title} ekranı`} sizes="(min-width: 1280px) 700px, 56vw" />}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              <p className="mt-4 text-[13px] text-slate-500 dark:text-slate-400">Örnek Veri</p>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  )
}
