import Link from 'next/link'
import { ArrowUpRight, CalendarPlus } from 'lucide-react'
import { MinutesLeft } from '@/components/dashboard/MinutesLeft'
import type { Quote } from '@/lib/quotes'
import { cn } from '@/lib/utils'

/**
 * Günün Ufku — Genel Bakış'ın ilk sorusunu cevaplar: "Şimdi sırada kim var?"
 *
 * Landing'deki galeri penceresinin panel karşılığı, ama süs değil bir SAAT:
 * güneş günün saatine göre ufukta ilerler (akşam yerini aya bırakır), gök o
 * saatin rengini alır, bugünün seansları ufuk çizgisine kendi saatinde dikilir.
 * Solda tek cümle ve tek eylem durur.
 *
 * Sunucu bileşeni; hareket saf CSS (`.horizon-*`, globals.css). Yalnız kalan
 * dakika istemcide azalır. Telefonda ufuk etiketleri sığmaz: orada yalnız
 * noktalar kalır, ayrıntı hemen alttaki "Bugün" listesindedir.
 */

type HorizonSession = {
  id: string
  clientId: string | null
  clientName: string
  time: string
  dateIso: string
  durationMin: number
  status: string
}

/** Ufkun kapladığı saatler — dışına düşen seans varsa genişler */
const DAWN = 7
const NIGHTFALL = 22
const SUNSET = 19
const HOUR_MARKS = [8, 12, 16, 20]

type Phase = 'dawn' | 'day' | 'dusk' | 'night'

const phaseOf = (hour: number): Phase =>
  hour < 6 || hour >= 20 ? 'night' : hour < 9 ? 'dawn' : hour < 17 ? 'day' : 'dusk'

const SKY: Record<Phase, string> = {
  dawn: 'from-indigo-900 via-indigo-600 to-amber-300',
  day: 'from-indigo-800 via-indigo-600 to-indigo-300',
  dusk: 'from-indigo-950 via-indigo-700 to-amber-500',
  night: 'from-slate-950 via-indigo-950 to-indigo-800',
}

const STARS: readonly (readonly [number, number, number])[] = [
  [8, 18, 2], [21, 9, 1.5], [37, 22, 1.5], [49, 10, 2], [58, 30, 1.5], [66, 14, 2], [74, 24, 1.5], [83, 9, 1.5], [92, 20, 2], [96, 38, 1.5],
]

export function DayHorizon({
  sessions,
  now,
  live,
  next,
  quote,
  weekCount,
}: {
  sessions: HorizonSession[]
  /** İstanbul duvar saati (`wallClockNow`) */
  now: Date
  live?: HorizonSession
  next?: HorizonSession
  quote: Quote
  weekCount: number
}) {
  const hourOf = (d: Date) => d.getHours() + d.getMinutes() / 60
  const nowHour = hourOf(now)
  const phase = phaseOf(nowHour)

  const active = sessions.filter((s) => s.status !== 'cancelled' && s.status !== 'no_show')
  const hours = active.map((s) => hourOf(new Date(s.dateIso)))
  const from = Math.min(DAWN, ...hours.map(Math.floor))
  const to = Math.max(NIGHTFALL, ...hours.map((h) => Math.ceil(h + 1)))
  const x = (h: number) => ((Math.min(Math.max(h, from), to) - from) / (to - from)) * 100

  // Güneş yayı: doğuşta ve batışta ufukta, öğlen tepede. Gece ay sabit durur.
  const isNight = phase === 'night'
  const lift = isNight ? 0.82 : Math.max(0, Math.sin(((nowHour - 6) / (SUNSET + 1 - 6)) * Math.PI))

  const done = active.filter((s) => s.status === 'completed').length
  // Saati geçmiş ama durumu işaretlenmemiş seans: gelir ve paket sayımı buna bakar
  const unmarked = active.length - done
  const focus = live ?? next
  const minutesTo = (iso: string, plus = 0) =>
    Math.max(0, Math.ceil((new Date(iso).getTime() + plus * 60_000 - now.getTime()) / 60_000))

  return (
    <section
      aria-label="Bugünün akışı"
      className={cn(
        'dark horizon relative mb-6 flex min-h-[21rem] flex-col overflow-hidden rounded-3xl bg-linear-to-b text-white shadow-2xl shadow-indigo-950/25 ring-1 ring-black/5 sm:min-h-[21rem]',
        SKY[phase],
      )}
    >
      {isNight && (
        <div aria-hidden className="absolute inset-x-0 top-0 h-3/5">
          {STARS.map(([sx, sy, r], i) => (
            <span
              key={i}
              className="absolute animate-[twinkle_4s_ease-in-out_infinite] rounded-full bg-amber-100"
              style={{ left: `${sx}%`, top: `${sy}%`, width: r, height: r, animationDelay: `${i * -0.8}s` }}
            />
          ))}
        </div>
      )}

      {/* Güneş ya da ay — ufuk bandının üstünde, günün saatinde */}
      <div aria-hidden className="absolute inset-x-6 bottom-[6.5rem] top-10 [--arc:12%] sm:inset-x-10 sm:[--arc:34%]">
        <div className="absolute" style={{ left: `${isNight ? 88 : x(nowHour)}%`, bottom: `calc(${lift} * var(--arc))` }}>
          <span className={cn('horizon-sun block -translate-x-1/2 translate-y-1/2 rounded-full', isNight ? 'horizon-moon h-14 w-14' : 'h-16 w-16 bg-linear-to-b from-amber-100 via-amber-300 to-amber-500 shadow-[0_0_90px_20px_rgba(var(--gold),0.45)] sm:h-24 sm:w-24')} />
        </div>
      </div>

      {/* Tepeler — iki kat, uzaktaki açık */}
      <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[6.45rem] h-20 w-full text-indigo-950 sm:h-24">
        <path className="horizon-hill" fill="currentColor" opacity="0.28" d="M0 120V74C90 52 170 34 262 48C352 62 402 90 498 82C606 73 664 26 778 30C880 34 938 78 1030 76C1106 74 1150 58 1200 46V120Z" />
        <path className="horizon-hill [animation-delay:120ms]" fill="currentColor" opacity="0.5" d="M0 120V96C120 84 190 104 300 100C430 95 520 70 650 84C770 97 840 108 960 98C1060 90 1130 84 1200 92V120Z" />
      </svg>

      {/* Metin alanının altındaki gölge: güneş arkasından geçse de okunur */}
      <div aria-hidden className="absolute inset-y-0 left-0 w-full bg-linear-to-r from-indigo-950/70 via-indigo-950/25 to-transparent sm:w-3/4" />

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-6 p-5 pb-4 sm:flex-row sm:p-8 sm:pb-6">
        <div className="min-w-0 max-w-xl">
          <h2 className="font-display text-[1.7rem] font-semibold leading-[1.12] tracking-tight sm:text-[2.15rem]">
            {live ? (
              <>
                Şu An <span className="sensitive">{live.clientName}</span> ile Seanstasın
              </>
            ) : next ? (
              <>
                Sırada <span className="sensitive">{next.clientName}</span> Var
              </>
            ) : active.length ? (
              'Bugünün Seansları Tamam'
            ) : (
              'Bugün Planlı Seans Yok'
            )}
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-white/80">
            {live ? (
              <>
                <span className="font-mono tabular-nums">{live.time}</span>&apos;de başladı, bitmesine{' '}
                <strong className="font-semibold text-white"><MinutesLeft key={live.id} minutes={minutesTo(live.dateIso, live.durationMin)} /></strong> var.
              </>
            ) : next ? (
              <>
                Saat <span className="font-mono tabular-nums">{next.time}</span>,{' '}
                <strong className="font-semibold text-white"><MinutesLeft key={next.id} minutes={minutesTo(next.dateIso)} /></strong> sonra.
                {done > 0 && ` Bugün ${done} seans tamamlandı.`}
              </>
            ) : active.length ? (
              unmarked > 0
                ? `${done} seans tamamlandı, ${unmarked} seansın durumunu işaretlemedin.`
                : `${done} seans tamamlandı. Kalan tek iş notların.`
            ) : (
              `Bu hafta toplam ${weekCount} seansın var.`
            )}
          </p>
          <Link
            href={focus?.clientId ? `/dashboard/clients/${focus.clientId}` : '/dashboard/agenda'}
            className="group mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-900 shadow-lg shadow-black/15 transition-transform duration-300 active:scale-[0.97]"
          >
            {focus?.clientId ? (
              <>
                Danışan Dosyasını Aç
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </>
            ) : (
              <>
                <CalendarPlus className="h-4 w-4" /> Ajandayı Aç
              </>
            )}
          </Link>
        </div>

        <figure className="hidden max-w-[17rem] shrink-0 self-start text-right lg:block">
          <blockquote className="text-[15px] italic leading-relaxed text-white/85">“{quote.text}”</blockquote>
          <figcaption className="mt-1.5 text-[13px] text-white/65">{quote.author}</figcaption>
        </figure>
      </div>

      {/* Ufuk: su, saat çentikleri ve bugünün seansları */}
      <div className="relative z-10 h-[6.5rem] shrink-0 bg-indigo-950/85">
        <span aria-hidden className="horizon-line absolute inset-x-0 top-0 h-px bg-amber-200/60" />
        {!isNight && (
          <span aria-hidden className="absolute inset-x-6 inset-y-0 sm:inset-x-10">
            <span
              className="absolute top-0 h-full w-28 -translate-x-1/2 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(var(--gold),0.4),transparent)]"
              style={{ left: `${x(nowHour)}%` }}
            />
          </span>
        )}
        <div className="absolute inset-x-6 inset-y-0 sm:inset-x-10">
          {HOUR_MARKS.map((h) => (
            <span key={h} aria-hidden className="absolute bottom-3 -translate-x-1/2 font-mono text-xs tabular-nums text-white/45" style={{ left: `${x(h)}%` }}>
              {String(h).padStart(2, '0')}
            </span>
          ))}
          <ol>
            {active.map((s, i) => {
              const isLive = s.id === live?.id
              const isNext = s.id === next?.id
              const past = s.status === 'completed'
              const body = (
                <>
                  <span
                    className={cn(
                      'horizon-lamp block h-3 w-3 rounded-full ring-4',
                      isLive || isNext ? 'bg-amber-300 ring-amber-300/25 shadow-[0_0_18px_rgba(var(--gold),0.9)]' : past ? 'bg-indigo-300 ring-indigo-950' : 'bg-white ring-indigo-950',
                    )}
                    style={{ '--i': i } as React.CSSProperties}
                  />
                  <span className="mt-2.5 hidden flex-col items-center leading-tight md:flex">
                    <span className={cn('font-mono text-[13px] font-semibold tabular-nums', isLive || isNext ? 'text-amber-200' : 'text-white')}>{s.time}</span>
                    <span className="sensitive mt-0.5 max-w-20 truncate text-xs text-white/70">{s.clientName.split(' ')[0]}</span>
                  </span>
                  <span className="sr-only md:hidden">{s.time}</span>
                </>
              )
              return (
                <li key={s.id} className="absolute top-0 -mt-1.5 -translate-x-1/2" style={{ left: `${x(hourOf(new Date(s.dateIso)))}%` }}>
                  {s.clientId ? (
                    <Link href={`/dashboard/clients/${s.clientId}`} className="tap tap-icon flex flex-col items-center rounded-lg">{body}</Link>
                  ) : (
                    <span className="flex flex-col items-center">{body}</span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
