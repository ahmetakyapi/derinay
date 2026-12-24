import { notFound } from 'next/navigation'
import { PrintSheet } from '@/components/invoice/PrintSheet'
import { getYearAnalytics, getBusinessInfo } from '@/lib/queries'
import { PAYMENT_METHOD_LABEL, OWNER_PLACEHOLDER } from '@/lib/constants'
import { formatDate, formatTRY, todayInput } from '@/lib/format'

export const dynamic = 'force-dynamic'

/**
 * Yıllık finans raporu — tarayıcı yazdırma ile PDF (muhasebeci dostu format).
 */
export default async function ReportPrintPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ year: string }>
  searchParams: Promise<{ auto?: string }>
}) {
  const params = await paramsPromise
  const searchParams = await searchParamsPromise
  const year = Number(params.year)
  if (!Number.isInteger(year) || year < 2000 || year > 2100) notFound()
  const [a, BUSINESS] = await Promise.all([getYearAnalytics(year), getBusinessInfo()])

  return (
    <PrintSheet
      back={{ href: '/dashboard/analytics', label: 'Analiz' }}
      auto={searchParams.auto === '1'}
      brand={BUSINESS.name}
      identity={<p>{BUSINESS.owner || OWNER_PLACEHOLDER} · {BUSINESS.title}</p>}
      title={`${year} Finans Raporu`}
      meta={<p className="text-xs text-slate-500">{formatDate(todayInput())} tarihinde hazırlandı</p>}
    >
        {/* Yıllık özet */}
        <div className="mt-6 grid grid-cols-2 gap-3 print:grid-cols-4 sm:grid-cols-4">
          <ReportStat label="Toplam Gelir" value={formatTRY(a.totals.income)} />
          <ReportStat label="Toplam Gider" value={formatTRY(a.totals.expense)} />
          <ReportStat label="Net Kâr" value={formatTRY(a.totals.net)} strong />
          <ReportStat label="Tahmini Vergi" value={formatTRY(a.totals.tax)} />
        </div>

        {/* Aylık döküm */}
        <h2 className="mt-8 print:mt-5 mb-3 text-base font-semibold text-slate-700">Aylık Döküm</h2>
        {/* Dar ekranda 7 sütun taşıyordu; yazdırmada kapsayıcı devre dışı */}
        <div tabIndex={0} role="region" aria-label="Aylık döküm tablosu" className="-mx-4 overflow-x-auto px-4 print:mx-0 print:overflow-visible print:px-0">
        <table className="w-full min-w-[720px] text-sm print:min-w-0">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
              <th className="py-2 print:py-1 font-semibold">Ay</th>
              <th className="py-2 print:py-1 text-right font-semibold">Gelir</th>
              <th className="py-2 print:py-1 text-right font-semibold">Gider</th>
              <th className="py-2 print:py-1 text-right font-semibold">Net</th>
              <th className="py-2 print:py-1 text-right font-semibold">Ödenecek KDV</th>
              <th className="py-2 print:py-1 text-right font-semibold">Gelir Vergisi</th>
              <th className="py-2 print:py-1 text-right font-semibold">Toplam Vergi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {a.months.map((m) => (
              <tr key={m.key} className={m.income || m.expense || m.totalDue ? undefined : 'text-slate-400'}>
                <td className="py-2 print:py-1 font-medium">{m.label}</td>
                <td className="py-2 print:py-1 text-right font-mono tabular-nums">{formatTRY(m.income)}</td>
                <td className="py-2 print:py-1 text-right font-mono tabular-nums">{formatTRY(m.expense)}</td>
                <td className="py-2 print:py-1 text-right font-mono font-semibold tabular-nums">{formatTRY(m.net)}</td>
                <td className="py-2 print:py-1 text-right font-mono tabular-nums">{formatTRY(m.kdvPayable)}</td>
                <td className="py-2 print:py-1 text-right font-mono tabular-nums">{formatTRY(m.incomeTax)}</td>
                <td className="py-2 print:py-1 text-right font-mono font-semibold tabular-nums">{formatTRY(m.totalDue)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 font-bold">
              <td className="py-2.5">Toplam</td>
              <td className="py-2.5 text-right font-mono tabular-nums">{formatTRY(a.totals.income)}</td>
              <td className="py-2.5 text-right font-mono tabular-nums">{formatTRY(a.totals.expense)}</td>
              <td className="py-2.5 text-right font-mono tabular-nums">{formatTRY(a.totals.net)}</td>
              <td className="py-2.5 text-right font-mono tabular-nums">{formatTRY(a.totals.kdv)}</td>
              <td className="py-2.5 text-right font-mono tabular-nums">{formatTRY(a.totals.tax - a.totals.kdv)}</td>
              <td className="py-2.5 text-right font-mono tabular-nums">{formatTRY(a.totals.tax)}</td>
            </tr>
          </tfoot>
        </table>
        </div>

        {/* Kırılımlar */}
        <div className="mt-8 print:mt-5 grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div>
            <h2 className="mb-3 text-base font-semibold text-slate-700">Gider Kategorileri</h2>
            {a.expenseByCategory.length ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {a.expenseByCategory.map((c) => (
                  <li key={c.category} className="flex justify-between gap-4 py-1.5 print:py-1">
                    <span className="min-w-0 truncate">{c.category}</span>
                    <span className="shrink-0 font-mono tabular-nums">{formatTRY(c.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">Veri yok.</p>
            )}
          </div>
          <div>
            <h2 className="mb-3 text-base font-semibold text-slate-700">Gelir Kategorileri</h2>
            {a.incomeByCategory.length ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {a.incomeByCategory.map((c) => (
                  <li key={c.category} className="flex justify-between gap-4 py-1.5 print:py-1">
                    <span className="min-w-0 truncate">{c.category}</span>
                    <span className="shrink-0 font-mono tabular-nums">{formatTRY(c.amount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">Veri yok.</p>
            )}

            <h2 className="mt-6 mb-3 text-base font-semibold text-slate-700">Tahsilat Yöntemleri</h2>
            <ul className="divide-y divide-slate-100 text-sm">
              {a.methodTotals.map((m) => (
                <li key={m.method} className="flex justify-between gap-4 py-1.5 print:py-1">
                  <span>
                    {PAYMENT_METHOD_LABEL[m.method]} <span className="text-slate-400">({m.count})</span>
                  </span>
                  <span className="font-mono tabular-nums">{formatTRY(m.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Dipnot */}
        <p className="mt-10 print:mt-5 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
          Bu rapor {BUSINESS.name} uygulamasından otomatik üretilmiştir. Gelir vergisi tutarları
          basitleştirilmiş bir tahmindir; resmi beyan yerine geçmez. KDV, taslak dışındaki
          makbuzlardan hesaplanır.
        </p>
    </PrintSheet>
  )
}

function ReportStat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 p-3 sm:p-3.5">
      <p className="text-[13px] font-medium text-slate-600">{label}</p>
      {/* Vurgulu değer daha KALIN olmalı; eskiden 600 iken diğerleri 700'dü */}
      <p className={`mt-1 whitespace-nowrap font-mono text-[15px] tabular-nums sm:text-base ${strong ? 'font-bold' : 'font-semibold'}`}>
        {value}
      </p>
    </div>
  )
}
