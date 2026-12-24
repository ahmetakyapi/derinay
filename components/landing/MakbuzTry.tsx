'use client'

import { useId, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { BloomMark } from '@/components/brand/BloomMark'
import { calcMakbuz } from '@/lib/finance'
import { formatTRY } from '@/lib/format'
import { TAX } from '@/lib/constants'
import { EASE_OUT_EXPO } from '@/lib/variants'
import { cn } from '@/lib/utils'

/**
 * Makbuz denemesi — ziyaretçi ücreti ve oranları değiştirir, makbuz o anda
 * yazılır. Hesap uydurma değil: panelin kullandığı `calcMakbuz`.
 */
const KDV = [0, 1, 10, 20] as const
const STOPAJ = [0, 20] as const

function Amount({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn('relative inline-grid overflow-hidden font-mono tabular-nums', className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <m.span
          key={value}
          initial={{ y: '60%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-60%', opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="whitespace-nowrap"
        >
          {value}
        </m.span>
      </AnimatePresence>
    </span>
  )
}

function Pills<T extends number>({ legend, options, value, onChange }: { legend: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">{legend}</legend>
      <div className="flex gap-1.5">
        {options.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === value}
            onClick={() => onChange(r)}
            className={cn(
              'min-h-11 min-w-12 rounded-xl border px-3 text-sm font-semibold transition-colors duration-200',
              r === value
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-500/25 text-slate-600 hover:border-indigo-500/60 dark:text-slate-300',
            )}
          >
            {r === 0 ? 'Yok' : `%${r}`}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function MakbuzTry() {
  const id = useId()
  const [brut, setBrut] = useState(4000)
  const [kdv, setKdv] = useState<(typeof KDV)[number]>(TAX.KDV_RATE as (typeof KDV)[number])
  const [stopaj, setStopaj] = useState<(typeof STOPAJ)[number]>(TAX.STOPAJ_RATE as (typeof STOPAJ)[number])
  const { kdvAmount, stopajAmount, netUcret, total } = calcMakbuz(brut, kdv, stopaj)

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="space-y-8 lg:col-span-5">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-300">Brüt Ücret</label>
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">{formatTRY(brut)}</span>
          </div>
          <input
            id={id}
            type="range"
            min={500}
            max={15000}
            step={250}
            value={brut}
            onChange={(e) => setBrut(Number(e.target.value))}
            aria-valuetext={formatTRY(brut)}
            style={{ '--fill': `${((brut - 500) / 14500) * 100}%` } as React.CSSProperties}
            className="ink-range mt-3"
          />
        </div>
        <div className="flex flex-wrap gap-x-10 gap-y-6">
          <Pills legend="KDV" options={KDV} value={kdv} onChange={setKdv} />
          <Pills legend="Stopaj" options={STOPAJ} value={stopaj} onChange={setStopaj} />
        </div>
        <p className="max-w-md border-t border-slate-500/20 pt-6 text-[15.5px] leading-[1.75] text-slate-600 dark:text-slate-400">
          Panelde danışanı da seçersin; makbuz numarası sıradan verilir, PDF olarak iner. Ödemesi geciken makbuz kendiliğinden işaretlenir.
        </p>
      </div>

      {/* Makbuz kâğıdı — alt kenarı koparılmış */}
      <div className="drop-shadow-2xl lg:col-span-7">
        <div className="receipt-paper relative bg-[rgb(var(--paper))] px-6 pb-14 pt-7 sm:px-10 sm:pt-9">
          <div className="flex items-start justify-between gap-4 border-b border-slate-500/20 pb-6">
            <div>
              <p className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Serbest Meslek Makbuzu</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Örnek Hesap</p>
            </div>
            <BloomMark aria-hidden className="h-9 w-9 text-amber-500" />
          </div>
          <dl className="divide-y divide-dashed divide-slate-500/20 text-[15px]">
            {[
              ['Brüt Ücret', formatTRY(brut), 'text-slate-800 dark:text-slate-100'],
              [stopaj ? `Stopaj (%${stopaj})` : 'Stopaj', stopaj ? `−${formatTRY(stopajAmount)}` : formatTRY(0), stopaj ? 'text-rose-700 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'],
              ['Net Ücret', formatTRY(netUcret), 'text-slate-800 dark:text-slate-100'],
              [kdv ? `KDV (%${kdv})` : 'KDV', kdv ? `+${formatTRY(kdvAmount)}` : formatTRY(0), kdv ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'],
            ].map(([label, value, tone]) => (
              <div key={label.split(' (')[0]} className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
                <dd className={tone}><Amount value={value} className="font-semibold" /></dd>
              </div>
            ))}
          </dl>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-2 border-slate-900/80 pt-5 dark:border-slate-200/70">
            <span className="text-lg font-bold text-slate-900 dark:text-white">Tahsil Edilecek</span>
            <Amount value={formatTRY(total)} className="text-[clamp(1.7rem,6vw,2.6rem)] font-semibold leading-tight tracking-tight text-indigo-700 dark:text-indigo-300" />
          </div>
        </div>
      </div>
    </div>
  )
}
