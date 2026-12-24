import Link from 'next/link'
import { Landmark, Receipt, TrendingUp, Info, FileDown, Scissors } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { TaxRadial, TaxBars } from '@/components/charts/lazy'
import { getTaxOverview } from '@/lib/queries'
import { formatTRY, wallClockNow } from '@/lib/format'
import { cn } from '@/lib/utils'

export const metadata = { title: 'Vergiler' }

export default async function TaxesPage() {
  const { months, current, taxRates } = await getTaxOverview()
  const year = wallClockNow().getFullYear()

  // Tam ay adı. Son 6 aylık pencere yıl sınırını aşabilir — geçen yıla ait
  // satırlarda yıl da yazılır, yoksa "Aralık" hangi yıl belli olmaz.
  const longLabel = (key: string) => {
    const [ky, km] = key.split('-').map(Number)
    return new Intl.DateTimeFormat('tr-TR', {
      month: 'long',
      ...(ky !== year ? { year: 'numeric' as const } : {}),
    }).format(new Date(ky, km - 1, 1))
  }
  const totals = months.reduce(
    (acc, m) => ({
      income: acc.income + m.income,
      expense: acc.expense + m.expense,
      kdv: acc.kdv + m.kdvPayable,
      incomeTax: acc.incomeTax + m.incomeTax,
      due: acc.due + m.totalDue,
    }),
    { income: 0, expense: 0, kdv: 0, incomeTax: 0, due: 0 },
  )

  const breakdown = [
    {
      label: 'Ödenecek KDV',
      value: current.kdvPayable,
      icon: Receipt,
      tone: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10',
      hint:
        current.kdvDeductible > 0
          ? `${formatTRY(current.kdvCollected, { compact: true })} hesaplanan − ${formatTRY(current.kdvDeductible, { compact: true })} indirilecek`
          : 'taslak hariç makbuzlardan hesaplanan',
    },
    {
      label: 'Gelir Vergisi',
      value: current.incomeTax,
      icon: TrendingUp,
      tone: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-500/10',
      hint:
        current.stopajCredited > 0
          ? `${formatTRY(current.incomeTaxGross, { compact: true })} tahmin − ${formatTRY(current.stopajCredited, { compact: true })} stopaj mahsubu`
          : `net kârın %${taxRates.incomeTaxRate}'i (tahmini)`,
    },
    {
      label: 'Toplam Yük',
      value: current.totalDue,
      icon: Landmark,
      tone: 'text-indigo-700 dark:text-indigo-300',
      bg: 'bg-indigo-500/10',
      hint: 'bu ay ödenecek',
    },
    ...(current.kdvCarry > 0
      ? [{
          label: 'Devreden KDV',
          value: current.kdvCarry,
          icon: Receipt,
          tone: 'text-sky-600 dark:text-sky-400',
          bg: 'bg-sky-500/10',
          hint: 'sonraki aya devreder',
        }]
      : []),
    ...(current.stopajWithheld > 0
      ? [{
          label: 'Kesilen Stopaj',
          value: current.stopajWithheld,
          icon: Scissors,
          tone: 'text-emerald-600 dark:text-emerald-400',
          bg: 'bg-emerald-500/10',
          hint: 'gelir vergisinden düşüldü',
        }]
      : []),
  ]

  return (
    <>
      <PageHeader
        title="Vergiler"
        subtitle="Toplanan KDV ve Tahmini Gelir Vergisi"
        action={
          <Link
            href={`/reports/${year}/print`}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500"
          >
            <FileDown className="h-4 w-4" /> PDF Rapor
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Radial özet + lejant */}
        <section className="glass rounded-2xl p-5">
          <h2 className="mb-2 text-[15px] font-semibold text-slate-700 dark:text-slate-200">
            Bu Ay Ödenecek
          </h2>
          <TaxRadial kdv={current.kdvPayable} incomeTax={current.incomeTax} />
          <div className="mt-3 space-y-2 border-t border-slate-500/10 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> KDV
              </span>
              <span className="sensitive font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatTRY(current.kdvPayable)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Gelir vergisi
              </span>
              <span className="sensitive font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatTRY(current.incomeTax)}
              </span>
            </div>
          </div>
        </section>

        {/* Kırılım — aksanlı kartlar */}
        <section className="lg:col-span-2">
          <div className="grid h-full grid-cols-2 gap-3 sm:gap-4">
            {breakdown.map((b) => (
              <div key={b.label} className="glass relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl p-4 sm:flex-row sm:gap-4 sm:p-5">
                <span className={cn('flex h-9 w-9 shrink-0 sm:h-11 sm:w-11 items-center justify-center rounded-xl', b.bg, b.tone)}>
                  <b.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
                  {b.label}
                </p>
                <p className={cn('sensitive mt-1.5 whitespace-nowrap font-mono text-[1.1rem] font-bold sm:text-[1.35rem] leading-tight tracking-tight tabular-nums', b.tone)}>
                  {formatTRY(b.value)}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{b.hint}</p>
                </div>
              </div>
            ))}

            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/6 p-4 col-span-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Info className="h-4 w-4" />
              </span>
              <div className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                <p className="mb-0.5 font-semibold text-slate-800 dark:text-slate-100">Tahmini Hesaplama</p>
                <p>
                  Gelir vergisi, net kâr üzerinden <strong>%{taxRates.incomeTaxRate}</strong> ile
                  hesaplanan basitleştirilmiş bir tahmindir; resmi beyan yerine geçmez. KDV beyanı hesaplanan
                  eksi indirilecektir: kestiğin makbuzların KDV&apos;sinden, gider belgelerinde
                  ödediğin KDV düşülür; indirilecek fazlaysa fark ödenmez, sonraki aya
                  <strong> devreder</strong>. Makbuzlarında kesilen <strong>stopaj</strong>, o
                  gelirin vergisinden peşin ödenmiş kısımdır ve bu tahminden düşülür. Fazla kesinti
                  varsa iade ya da mahsup konusudur, burada gösterilmez.
                  Oranları <strong>Ayarlar</strong>&apos;dan değiştirebilirsin.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Vergi yükü trendi */}
      <section className="glass mt-6 rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-slate-700 dark:text-slate-200">
            Vergi Yükü Trendi
          </h2>
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> KDV</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> Gelir v.</span>
          </div>
        </div>
        <TaxBars data={months} />
      </section>

      {/* Aylık döküm — bu ay vurgulu, dönem toplamı altta */}
      <section className="glass mt-6 overflow-hidden rounded-2xl">
        <h2 className="border-b border-slate-500/10 px-5 py-4 text-[15px] font-semibold text-slate-700 dark:text-slate-200">
          Aylık Döküm
        </h2>
        <div tabIndex={0} role="region" aria-label="Aylık vergi dökümü" className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-[13px] text-slate-600 dark:text-slate-400">
                <th className="px-5 py-2.5 font-medium">Ay</th>
                <th className="px-5 py-2.5 text-right font-medium">Gelir</th>
                <th className="px-5 py-2.5 text-right font-medium">Gider</th>
                <th className="px-5 py-2.5 text-right font-medium">Ödenecek KDV</th>
                <th className="px-5 py-2.5 text-right font-medium">Gelir v.</th>
                <th className="px-5 py-2.5 text-right font-medium">Toplam Vergi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-500/10">
              {months.map((m, i) => {
                const isCurrent = i === months.length - 1
                return (
                  <tr
                    key={m.key}
                    className={cn(
                      'text-slate-700 dark:text-slate-200',
                      isCurrent && 'bg-amber-500/6',
                    )}
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-medium">
                      <span className="flex items-center gap-2">
                        {longLabel(m.key)}
                        {isCurrent && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                            Bu Ay
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="sensitive px-5 py-3 text-right font-mono text-[13px] tabular-nums text-emerald-600 dark:text-emerald-400">{formatTRY(m.income)}</td>
                    <td className="sensitive px-5 py-3 text-right font-mono text-[13px] tabular-nums text-rose-600 dark:text-rose-400">{formatTRY(m.expense)}</td>
                    <td className="sensitive px-5 py-3 text-right font-mono text-[13px] tabular-nums">{formatTRY(m.kdvPayable)}</td>
                    <td className="sensitive px-5 py-3 text-right font-mono text-[13px] tabular-nums">{formatTRY(m.incomeTax)}</td>
                    <td className="sensitive px-5 py-3 text-right font-mono text-[13px] font-bold tabular-nums text-slate-900 dark:text-white">{formatTRY(m.totalDue)}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-500/15 bg-slate-500/5 font-bold text-slate-900 dark:text-white">
                <td className="px-5 py-3.5">Son {months.length} Ay</td>
                <td className="sensitive px-5 py-3.5 text-right font-mono text-[13px] tabular-nums text-emerald-600 dark:text-emerald-400">{formatTRY(totals.income)}</td>
                <td className="sensitive px-5 py-3.5 text-right font-mono text-[13px] tabular-nums text-rose-600 dark:text-rose-400">{formatTRY(totals.expense)}</td>
                <td className="sensitive px-5 py-3.5 text-right font-mono text-[13px] tabular-nums">{formatTRY(totals.kdv)}</td>
                <td className="sensitive px-5 py-3.5 text-right font-mono text-[13px] tabular-nums">{formatTRY(totals.incomeTax)}</td>
                <td className="sensitive px-5 py-3.5 text-right font-mono text-[13px] font-bold tabular-nums">{formatTRY(totals.due)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  )
}
