'use client'

import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RollingNumber } from '@/components/ui/RollingNumber'
import { Sparkline } from '@/components/ui/Sparkline'

type Accent = 'emerald' | 'rose' | 'indigo' | 'amber' | 'sky'

/** Mürekkep eğrisinin rengi — kartın vurgusuyla aynı aile */
const INK: Record<Accent, string> = {
  emerald: 'text-emerald-500 dark:text-emerald-400',
  rose: 'text-rose-500 dark:text-rose-400',
  indigo: 'text-indigo-500 dark:text-indigo-400',
  amber: 'text-amber-500 dark:text-amber-400',
  sky: 'text-sky-500 dark:text-sky-400',
}

const ACCENTS: Record<Accent, { icon: string; glow: string }> = {
  emerald: {
    icon: 'text-emerald-600 bg-emerald-500/12 dark:text-emerald-400',
    glow: 'before:bg-emerald-500/10',
  },
  rose: {
    icon: 'text-rose-600 bg-rose-500/12 dark:text-rose-400',
    glow: 'before:bg-rose-500/10',
  },
  indigo: {
    icon: 'text-indigo-600 bg-indigo-500/12 dark:text-indigo-400',
    glow: 'before:bg-indigo-500/10',
  },
  amber: {
    icon: 'text-amber-600 bg-amber-500/12 dark:text-amber-400',
    glow: 'before:bg-amber-500/10',
  },
  sky: {
    icon: 'text-sky-600 bg-sky-500/12 dark:text-sky-400',
    glow: 'before:bg-sky-500/10',
  },
}

export function StatCard({
  label,
  value,
  icon,
  accent = 'indigo',
  change,
  hint,
  roll = false,
  trend,
  goodDirection = 'up',
}: {
  label: string
  value: string
  icon: React.ReactNode
  accent?: Accent
  change?: number | null
  hint?: string
  /** Rakamlar ilk yüklemede yuvarlanarak oturur (yalnız ilk ekrandaki KPI'lar).
   *  0'dan SAYMAZ: değer HTML'de zaten son hâliyle durur. */
  roll?: boolean
  /** Son ayların serisi — sağ altta mürekkep eğrisi (eğilim işareti) */
  trend?: { values: number[]; title: string }
  /** Hangi yön "iyi"dir — gelir/net için 'up', gider için 'down'.
   *  Ok yönü artış/azalışı, renk ise iyi/kötü olduğunu gösterir. */
  goodDirection?: 'up' | 'down'
}) {
  const a = ACCENTS[accent]
  // Ok = değişimin yönü; renk = bu yönün "iyi" mi kötü mü olduğu.
  const rising = (change ?? 0) > 0
  const isGood = change == null || change === 0 ? null : goodDirection === 'up' ? change > 0 : change < 0

  return (
    // Giriş CSS ile (`.stat-rise`, kardeş sırasına göre kademeli). Framer
    // KULLANILMAZ: bittiğinde satır içi `transform: none` bırakıyor ve
    // aşağıdaki hover kalkışını eziyordu.
    <div
      className={cn(
        'stat-rise glass group relative overflow-hidden rounded-2xl p-4 sm:p-5',
        // Üstüne gelince kart hafifçe kalkar, köşedeki renk hâlesi büyür
        'transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-xl',
        'before:pointer-events-none before:absolute before:-right-8 before:-top-8 before:h-28 before:w-28 before:rounded-full before:blur-2xl before:content-[""]',
        'before:transition-transform before:duration-700 before:ease-[cubic-bezier(0.16,1,0.3,1)] hover:before:scale-[2.2]',
        a.glow,
      )}
    >
      {/* İkon ETİKETİN yanında, tutarın değil: telefonda iki sütunlu rafta
          "₺25.500,00" ikonun altına giriyor ve son hanesi okunmuyordu. */}
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[13px] font-medium text-slate-600 dark:text-slate-400">{label}</p>
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-6 group-hover:scale-110 sm:h-9 sm:w-9 sm:rounded-xl [&>svg]:h-4 [&>svg]:w-4 sm:[&>svg]:h-[18px] sm:[&>svg]:w-[18px]',
              a.icon,
            )}
          >
            {icon}
          </span>
        </div>
        {/* sensitive: gizlilik modunda tutarlar da bulanır */}
        {/* font-mono ŞART: display ailesinin ₺ glifi yanlış (bkz. globals.css) */}
        <p className="sensitive mt-2 whitespace-nowrap font-mono text-[clamp(1.05rem,5vw,1.3rem)] font-bold leading-none tracking-tight tabular-nums text-slate-900 dark:text-white sm:mt-2.5 sm:text-[1.6rem]">
          {roll ? <RollingNumber value={value} /> : value}
        </p>
      </div>

      {(change !== undefined && change !== null) || hint ? (
        <div className="relative z-10 mt-3.5 flex items-center gap-2 text-xs">
          {change !== undefined && change !== null && (
            <span
              aria-label={`Geçen döneme göre %${Math.abs(change).toFixed(0)} ${rising ? 'arttı' : change === 0 ? 'değişmedi' : 'azaldı'}`}
              className={cn(
                'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono font-semibold tabular-nums',
                isGood === null
                  ? 'bg-slate-500/12 text-slate-500 dark:text-slate-400'
                  : isGood
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
              )}
            >
              {change === 0 ? <Minus className="h-3 w-3" /> : rising ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              %{Math.abs(change).toFixed(0)}
            </span>
          )}
          {hint && <span className="min-w-0 truncate text-slate-500 dark:text-slate-400">{hint}</span>}
          {trend && (
            <Sparkline
              values={trend.values}
              title={trend.title}
              width={72}
              height={30}
              className={cn('-my-1 ml-auto hidden shrink-0 sm:block', INK[accent])}
            />
          )}
        </div>
      ) : null}
    </div>
  )
}
