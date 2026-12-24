'use client'

import { useRef } from 'react'
import { m, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Shot } from '@/components/landing/Shot'
import { cn } from '@/lib/utils'

/**
 * Bir gün — sabit gökyüzü, kaydırdıkça geçen zaman.
 *
 * Bölüm ekrana sabitlenir; güneş soldan doğar, tepeyi aşar, sağda batar ve
 * yerini aya bırakır. Gök üç katmandır (sabah / öğle / gece), yalnız
 * opaklıkları oynar. Her saatte panelin o an işe yarayan GERÇEK kartı gelir.
 *
 * Hareket azaltmada bölüm normal akışa döner: gökyüzü öğle hâlinde durur, üç an
 * alt alta dizilir (hepsi CSS'ten, bkz. Showcase.tsx notu).
 */
const MOMENTS = [
  { time: 'Sabah', shot: 'kart-bugun', title: 'Güne Hazır Başla', body: 'Bugün kim geliyor, hangi seansın notu eksik, kim bir süredir gelmedi. Kahveni bitirmeden hepsini görmüş olursun.', alt: 'Bugünün seansları ve yarın için hatırlatma listesi', width: 'max-w-md' },
  { time: 'Seans Arası', shot: 'kart-not', title: 'Notunu Sıcağı Sıcağına Yaz', body: 'Danışan çıkar çıkmaz iki dakika yeter. Şablonlar hazır, ruh hali tek dokunuş; yarım kalan not kaybolmaz.', alt: 'Seans notu formu: kayıt türü, şablonlar ve ruh hali', width: 'max-w-[19rem] xl:max-w-88' },
  { time: 'Akşam', shot: 'kart-tahsilat', title: 'Hesabı Kapat, Işığı Söndür', body: 'Kim ödedi, kimin ödemesi gecikti belli. Hatırlatma mesajını tek dokunuşla gönderir, günü kapatırsın.', alt: 'Ödemesi bekleyen danışanların listesi', width: 'max-w-sm' },
] as const

/**
 * Her anın sahnede kaldığı aralık + o noktalardaki hâli (-1 gelecek, 0 sahnede,
 * 1 gitti). Aralık 0–1 DIŞINA taşmaz: motion bunu yerel kaydırma animasyonuna
 * çevirir, tarayıcı negatif/1'den büyük offset'te hata fırlatıp sayfayı düşürür.
 */
const STEPS: readonly { at: number[]; pos: number[] }[] = [
  { at: [0, 0.24, 0.32], pos: [0, 0, 1] },
  { at: [0.32, 0.4, 0.58, 0.66], pos: [-1, 0, 0, 1] },
  { at: [0.66, 0.74, 1], pos: [-1, 0, 0] },
]

function Moment({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const t = MOMENTS[i]
  const { at, pos } = STEPS[i]
  const opacity = useTransform(progress, at, pos.map((v) => (v ? 0 : 1)))
  const y = useTransform(progress, at, pos.map((v) => v * -60))
  const cardY = useTransform(progress, at, pos.map((v) => v * -120))
  return (
    <m.div
      style={{ opacity }}
      className="absolute inset-0 flex items-center motion-reduce:relative motion-reduce:py-12 motion-reduce:opacity-100!"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-x-16 gap-y-7 px-6 sm:px-10 lg:grid-cols-2">
        <m.div style={{ y }} className="motion-reduce:transform-none!">
          <h3 className="max-w-xl font-display text-[clamp(2.1rem,5vw,4.4rem)] font-bold leading-[1.04] tracking-[-0.05em] text-white">{t.title}</h3>
          <p className="mt-4 max-w-md text-[15.5px] leading-[1.7] text-white/85 sm:mt-6 sm:text-[17px]">{t.body}</p>
        </m.div>
        <m.div style={{ y: cardY }} className={cn('w-full motion-reduce:transform-none! lg:justify-self-end', t.width)}>
          {/* Kısa ekranda kart alttan taşmaz, solarak kesilir */}
          <div className={cn('max-h-[42svh] overflow-hidden rounded-3xl shadow-[0_50px_100px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/25 lg:max-h-[72svh]', i > 0 && 'max-lg:[mask-image:linear-gradient(#000_80%,transparent)]')}>
            <Shot name={t.shot} theme="light" alt={t.alt} sizes="(min-width: 640px) 448px, 88vw" />
          </div>
        </m.div>
      </div>
    </m.div>
  )
}

export function DaySky() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const noon = useTransform(p, [0.12, 0.38, 0.55, 0.72], [0, 1, 1, 0])
  const night = useTransform(p, [0.56, 0.8], [0, 1])
  // Güneş yayı: x doğrusal, y tepe yapar
  const sunX = useTransform(p, [0, 0.72], ['6vw', '84vw'])
  const sunY = useTransform(p, [0, 0.18, 0.36, 0.54, 0.72], ['52%', '22%', '9%', '24%', '80%'])
  const sunFade = useTransform(p, [0.6, 0.72], [1, 0])
  const moonY = useTransform(p, [0.7, 1], ['80%', '12%'])
  const moonFade = useTransform(p, [0.7, 0.8], [0, 1])
  const far = useTransform(p, [0, 1], ['0%', '-7%'])
  const near = useTransform(p, [0, 1], ['0%', '-14%'])

  return (
    <section id="gun" ref={ref} className="dark relative z-10 h-[340svh] bg-indigo-900 text-white motion-reduce:h-auto">
      <h2 className="sr-only">Sabahtan Akşama Bir Gün</h2>
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:relative motion-reduce:h-auto">
        {/* Gök */}
        <div aria-hidden className="absolute inset-0 bg-linear-to-b from-indigo-900 via-indigo-500 to-amber-300" />
        <m.div aria-hidden style={{ opacity: noon }} className="absolute inset-0 bg-linear-to-b from-indigo-700 via-indigo-400 to-indigo-200 motion-reduce:opacity-100!" />
        <m.div aria-hidden style={{ opacity: night }} className="absolute inset-0 bg-linear-to-b from-slate-950 via-indigo-950 to-indigo-800 motion-reduce:opacity-0!">
          {STARS.map(([x, y, r], n) => (
            <span
              key={n}
              className="absolute animate-[twinkle_3.8s_ease-in-out_infinite] rounded-full bg-amber-100"
              style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, animationDelay: `${n * -0.6}s` }}
            />
          ))}
        </m.div>

        {/* Güneş ve ay */}
        {/* Telefonda yay ekranın en üst şeridinde kalır: yazının arkasından geçmesin */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-[17svh] motion-reduce:hidden lg:h-svh">
        <m.div style={{ x: sunX, y: sunY, opacity: sunFade }} className="absolute inset-0">
          <span className="block h-14 w-14 -translate-x-1/2 rounded-full bg-linear-to-b from-amber-100 via-amber-300 to-amber-500 shadow-[0_0_140px_50px_rgba(var(--gold),0.5)] lg:h-36 lg:w-36" />
        </m.div>
        <m.div style={{ y: moonY, opacity: moonFade }} className="absolute inset-0">
          <span className="horizon-moon absolute left-[78%] block h-14 w-14 rounded-full lg:left-[50%] lg:h-24 lg:w-24" />
        </m.div>
        </div>

        {/* Tepeler: üç kat, kendi hızlarında kayar */}
        <m.svg aria-hidden style={{ x: far }} viewBox="0 0 1600 260" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[42%] w-[115%] text-indigo-950 motion-reduce:transform-none!">
          <path fill="currentColor" opacity="0.28" d="M0 260V120C120 70 230 60 350 96C470 132 540 150 680 104C820 58 900 20 1060 60C1190 92 1290 130 1410 104C1490 86 1550 70 1600 78V260Z" />
          <path fill="currentColor" opacity="0.45" d="M0 260V170C150 130 270 150 420 168C570 186 700 128 860 122C1020 116 1130 178 1290 176C1430 174 1520 138 1600 130V260Z" />
        </m.svg>
        <m.svg aria-hidden style={{ x: near }} viewBox="0 0 1600 200" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[22%] w-[120%] text-indigo-950 motion-reduce:transform-none!">
          <path fill="currentColor" opacity="0.9" d="M0 200V96C180 60 320 112 500 104C700 95 820 40 1010 52C1190 64 1320 118 1600 84V200Z" />
        </m.svg>
        {/* Metnin altındaki gölge: gök sabah açıkken de beyaz yazı okunur */}
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-indigo-950/60 via-indigo-950/45 to-transparent lg:bg-linear-to-r lg:from-indigo-950/65 lg:via-indigo-950/20 lg:to-transparent" />

        {MOMENTS.map((t, i) => (
          <Moment key={t.time} i={i} progress={p} />
        ))}

        {/* Günün ilerleyişi */}
        <div aria-hidden className="absolute inset-x-6 bottom-6 mx-auto max-w-7xl motion-reduce:hidden sm:inset-x-10 sm:bottom-9">
          <div className="h-[3px] overflow-hidden rounded-full bg-white/20">
            <m.div style={{ scaleX: p }} className="h-full origin-left rounded-full bg-amber-300" />
          </div>
          <div className="mt-3 flex justify-between text-sm font-medium text-white/80">
            {MOMENTS.map((t) => (
              <span key={t.time}>{t.time}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/** [x%, y%, çap px] */
const STARS: readonly (readonly [number, number, number])[] = [
  [6, 12, 2], [13, 28, 1.5], [21, 8, 2], [29, 20, 1.5], [38, 11, 2.5], [46, 26, 1.5], [54, 7, 2], [61, 18, 1.5], [69, 9, 2], [76, 30, 1.5], [83, 14, 2], [91, 24, 2], [96, 8, 1.5], [34, 36, 1.5], [57, 38, 1.5],
]
