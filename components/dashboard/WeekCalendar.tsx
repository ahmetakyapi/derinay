import Link from 'next/link'
import { CLIENT_COLOR_DOT } from '@/lib/constants'
import { cn } from '@/lib/utils'

type Item = {
  id: string
  time: string
  clientName: string
  clientId: string | null
  colorTag: string
  status: string
  durationMin: number
}
type Day = { key: string; label: string; dayNum: number; items: Item[] }

export function WeekCalendar({ days, todayKey }: { days: Day[]; todayKey: string }) {
  return (
    <div className="grid grid-cols-2 gap-2 max-sm:[&>*:last-child]:col-span-2 max-sm:[&>*:last-child]:min-h-16 sm:grid-cols-4 lg:grid-cols-7">
      {days.map((d) => {
        const isToday = d.key === todayKey
        return (
          <div
            key={d.key}
            className={cn(
              'flex min-h-[96px] flex-col rounded-xl border p-2.5 transition-colors sm:min-h-[120px]',
              isToday ? 'border-indigo-500/40 bg-indigo-500/6 shadow-lg shadow-indigo-500/5' : 'border-slate-500/10',
            )}
          >
            <div className="mb-2 flex items-baseline justify-between">
              <span className={cn('text-xs font-semibold', isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400')}>
                {d.label}
              </span>
              <span className={cn('relative text-sm font-bold', isToday ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300')}>
                {d.dayNum}
                {isToday && <span className="absolute -right-2 top-0 h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-1.5">
              {d.items.length ? (
                d.items.map((s) => {
                  const dim = s.status === 'cancelled' || s.status === 'no_show'
                  const chip = (
                    <div
                      className={cn(
                        'rounded-lg border border-slate-500/10 bg-white/55 px-2 py-1.5 transition-colors dark:bg-white/3',
                        !dim && 'hover:border-indigo-500/30',
                        dim && 'opacity-50',
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', CLIENT_COLOR_DOT[s.colorTag] ?? CLIENT_COLOR_DOT.indigo)} />
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">{s.time}</span>
                      </div>
                      <p className={cn('sensitive mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300', dim && 'line-through')}>
                        {s.clientName}
                      </p>
                    </div>
                  )
                  return s.clientId ? (
                    <Link key={s.id} href={`/dashboard/clients/${s.clientId}`}>{chip}</Link>
                  ) : (
                    <div key={s.id}>{chip}</div>
                  )
                })
              ) : (
                <span className="mt-auto text-center text-xs text-slate-500 dark:text-slate-400">Boş</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
