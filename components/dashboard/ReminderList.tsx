import Link from 'next/link'
import { Check, ChevronRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ReminderItem = {
  key: string
  icon: LucideIcon
  tone: 'rose' | 'amber' | 'emerald' | 'sky' | 'violet'
  href: string
  title: string
  detail: string
  /** Ayrıntıda danışan adı ya da tutar varsa gizlilik modunda bulanır */
  sensitive?: boolean
}

const TONE: Record<ReminderItem['tone'], string> = {
  rose: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
  amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
  violet: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
}

/** Genel Bakış → Hatırlatmalar. Renk yalnız ikonda; satır çerçevesiz, tıklanınca işin yerine gider. */
export function ReminderList({ items }: { items: ReminderItem[] }) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
          <Check className="h-5 w-5" />
        </span>
        <p className="text-sm text-slate-500 dark:text-slate-400">Bekleyen bir iş yok, her şey güncel.</p>
      </div>
    )
  }
  return (
    <ul className="-mx-2 flex flex-1 flex-col divide-y divide-slate-500/8">
      {items.map((r) => (
        <li key={r.key} className="flex flex-1 flex-col justify-center">
          <Link
            href={r.href}
            className="group flex min-h-14 flex-1 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-slate-500/7 active:bg-slate-500/12"
          >
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', TONE[r.tone])}>
              <r.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{r.title}</span>
              <span className={cn('block truncate text-[13px] text-slate-500 dark:text-slate-400', r.sensitive && 'sensitive')}>{r.detail}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
