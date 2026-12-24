import { MOOD_LABEL, MOOD_BG, MOODS, type Mood } from '@/lib/constants'
import { formatDateShort } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Ruh hali seyri: seans notlarındaki ruh hallerinin zaman çizgisi.
 * Beş kademe solda yazılı (renk tek başına anlam taşımaz); noktalar kartın
 * bütün genişliğine yayılır, üç kayıtla da on kayıtla da dolu görünür.
 */
const PLOT_H = 148
const y = (m: Mood) => ((MOODS.indexOf(m) + 0.5) / MOODS.length) * 100

export function MoodTrail({ entries }: { entries: { mood: Mood; date: string }[] }) {
  if (!entries.length) {
    return (
      <p className="py-3 text-center text-[13px] text-slate-500 dark:text-slate-400">
        Not eklerken ruh hali seçersen danışanın seyri burada görünür.
      </p>
    )
  }

  // Kronolojik (eski → yeni), son 10 kayıt
  const trail = entries.slice(0, 10).reverse()
  const x = (i: number) => ((i + 0.5) / trail.length) * 100
  const every = Math.ceil(trail.length / 5)

  return (
    <div className="flex gap-3">
      <div aria-hidden className="flex shrink-0 flex-col text-xs text-slate-500 dark:text-slate-400" style={{ height: PLOT_H }}>
        {MOODS.map((m) => (
          <span key={m} className="flex flex-1 items-center">{MOOD_LABEL[m]}</span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative" style={{ height: PLOT_H }}>
          {MOODS.map((m) => (
            <span key={m} aria-hidden className="absolute inset-x-0 h-px bg-slate-500/10" style={{ top: `${y(m)}%` }} />
          ))}
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-slate-400/70 dark:text-slate-500">
            <polyline
              points={trail.map((e, i) => `${x(i)},${y(e.mood)}`).join(' ')}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <ol>
            {trail.map((e, i) => (
              <li
                key={i}
                title={`${MOOD_LABEL[e.mood]} · ${formatDateShort(e.date)}`}
                className={cn('absolute -ml-[7px] -mt-[7px] h-3.5 w-3.5 rounded-full ring-4 ring-[rgb(var(--paper))]', MOOD_BG[e.mood])}
                style={{ left: `${x(i)}%`, top: `${y(e.mood)}%` }}
              >
                <span className="sr-only">{formatDateShort(e.date)}: {MOOD_LABEL[e.mood]}</span>
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden className="relative mt-1 h-5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {trail.map((e, i) =>
            i % every === 0 ? (
              <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${x(i)}%` }}>{formatDateShort(e.date)}</span>
            ) : null,
          )}
        </div>
      </div>
    </div>
  )
}
