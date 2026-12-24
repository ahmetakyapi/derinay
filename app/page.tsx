'use client'

import { Suspense } from 'react'
import { m, useScroll, useSpring, MotionConfig } from 'motion/react'
import { useSpotlight } from '@/hooks/useSpotlight'
import { BrushPull } from '@/components/brand/Brush'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { Preloader } from '@/components/motion/Preloader'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { Hero } from '@/components/landing/Hero'
import { Showcase } from '@/components/landing/Showcase'
import { CapabilityIndex } from '@/components/landing/CapabilityIndex'
import { DaySky } from '@/components/landing/DaySky'
import { NotebookScene, FinanceScene, TrustScene, Closing } from '@/components/landing/Scenes'
import { InkEdge } from '@/components/landing/InkEdge'

/**
 * Landing — bir günün hikâyesi: gün doğar, iş yapılır, gece olur.
 *
 * Her bölüm kendi düzenini ve hareketini içeriğinden alır, hiçbiri tekrar etmez.
 * Ürün artık çizim değil GERÇEK ekran görüntüsüyle anlatılır (`Shot`):
 *
 *   açılış    → oturumda bir kez: galeri penceresi kurulur
 *   kahraman  → iki satır manşet + kemerli pencere; kaydırdıkça güneş batar
 *   vitrin    → gece adası: dört ekran sekmesi + telefon
 *   #panel    → satır listesi, yanında o satırın ekranı (telefonda akordiyon)
 *   #gun      → sabit gökyüzü; kaydırma sabahtan geceye götürür
 *   #defter   → bir danışanın yolu: çizgi soldan sağa açılır
 *   #finans   → ziyaretçinin rakamıyla yazılan makbuz (`calcMakbuz`)
 *   #guven    → çalışan gizlilik modu anahtarı
 *   kapanış   → ay doğar, altlıkla tek gece manzarası
 *
 * Hareket azaltmada perde atlanır, Lenis kapanır, sahneler normal akışa döner.
 */

export default function Home() {
  const spotlight = useSpotlight(620, 'rgba(var(--pine), 0.08)')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })

  return (
    <MotionConfig reducedMotion="user">
      <Preloader />
      <SmoothScroll />
      <Header />

      {/* overflow-x-CLIP, hidden DEĞİL: hidden bir kaydırma kabı kurar ve
          içerideki `position: sticky` (dizin başlığı, gün sahnesi) ölür. */}
      <main id="lp-main" tabIndex={-1} className="relative min-h-dvh overflow-x-clip outline-hidden">
        <m.div className="pointer-events-none fixed inset-0 z-0" style={{ background: spotlight }} />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-svh" aria-hidden>
          <div className="absolute -left-24 top-32 hidden h-80 w-80 animate-float rounded-full bg-indigo-500/10 blur-3xl motion-reduce:animate-none md:block" />
          <div className="absolute right-[-80px] top-64 hidden h-96 w-96 animate-float-slow rounded-full bg-amber-500/10 blur-3xl motion-reduce:animate-none md:block" />
        </div>

        {/* Mürekkep omurgası — sayfanın ilerleme göstergesi */}
        <m.div
          aria-hidden
          style={{ scaleY: progress }}
          className="pointer-events-none fixed bottom-24 left-4 top-24 z-40 hidden w-[8px] origin-top text-slate-900/25 mix-blend-multiply dark:text-white/20 dark:mix-blend-screen 2xl:block"
        >
          <BrushPull className="h-full w-full" />
        </m.div>

        {/* Ekranın altındaki her bölüm kendi Suspense sınırında: içerik yine
            sunucuda basılır (hiçbiri askıya alınmaz) ama React hidrasyonu
            bölüm bölüm, araya tarayıcıya nefes vererek yapar — tek uzun
            görev telefonda TBT'yi ~1 sn'ye çıkarıyordu. */}
        <Hero />

        <div className="relative z-10 pt-6 sm:pt-10">
          <Suspense fallback={null}><Showcase /></Suspense>
        </div>
        <InkEdge edge="bottom" seed={19} className="text-indigo-950" />

        <Suspense fallback={null}><CapabilityIndex /></Suspense>
        {/* Renk değişen her sınır suluboya kenarıyla birleşir (InkEdge notu) */}
        <InkEdge seed={3} className="text-indigo-900" />
        <Suspense fallback={null}><DaySky /></Suspense>
        <InkEdge edge="bottom" seed={5} className="text-indigo-950" />
        <Suspense fallback={null}><NotebookScene /></Suspense>
        <InkEdge seed={11} className="text-[rgb(var(--sand))]" />
        <Suspense fallback={null}><FinanceScene /></Suspense>
        <InkEdge edge="bottom" seed={13} className="text-[rgb(var(--sand))]" />
        <Suspense fallback={null}><TrustScene /></Suspense>
        <InkEdge seed={17} className="text-indigo-950" />
        <Suspense fallback={null}><Closing /></Suspense>
      </main>

      <Suspense fallback={null}><Footer /></Suspense>
    </MotionConfig>
  )
}
