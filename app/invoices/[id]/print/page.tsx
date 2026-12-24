import { notFound } from 'next/navigation'
import { PrintSheet } from '@/components/invoice/PrintSheet'
import { getInvoiceDetail, getBusinessInfo } from '@/lib/queries'
import { INVOICE_STATUS_LABEL, OWNER_PLACEHOLDER } from '@/lib/constants'
import { formatTRY, formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function InvoicePrintPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ auto?: string }>
}) {
  const params = await paramsPromise
  const searchParams = await searchParamsPromise
  const [inv, BUSINESS] = await Promise.all([getInvoiceDetail(params.id), getBusinessInfo()])
  if (!inv) notFound()

  return (
    <PrintSheet
      back={{ href: '/dashboard/invoices', label: 'Makbuzlar' }}
      auto={searchParams.auto === '1'}
      brand={BUSINESS.name}
      identity={
        <>
          <p className="font-semibold text-slate-700">{BUSINESS.owner || OWNER_PLACEHOLDER}</p>
          <p>{BUSINESS.title}</p>
          <p>{BUSINESS.address}</p>
          <p>{[BUSINESS.phone, BUSINESS.email].filter(Boolean).join(' · ')}</p>
        </>
      }
      title="Serbest Meslek Makbuzu"
      meta={
        <p className="flex items-center gap-3 print:justify-end sm:justify-end">
          <span className="font-mono text-sm font-semibold">{inv.number}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{INVOICE_STATUS_LABEL[inv.status]}</span>
        </p>
      }
    >
        {/* Taraflar + tarihler */}
        <div className="mt-8 grid gap-6 text-sm print:grid-cols-2 sm:grid-cols-2 sm:gap-8">
          <div>
            <p className="mb-1 text-[13px] font-semibold text-slate-600">Makbuz Edilen</p>
            <p className="font-bold">{inv.clientName ?? 'Genel Müşteri'}</p>
            {inv.clientEmail && <p className="text-slate-500">{inv.clientEmail}</p>}
            {inv.clientPhone && <p className="text-slate-500">{inv.clientPhone}</p>}
          </div>
          <div className="flex gap-8 print:justify-end sm:justify-end sm:text-right">
            <div>
              <p className="text-[13px] font-semibold text-slate-600">Düzenleme Tarihi</p>
              <p className="font-semibold">{formatDate(inv.issueDate)}</p>
            </div>
            {inv.dueDate && (
              <div>
                <p className="text-[13px] font-semibold text-slate-600">Vade Tarihi</p>
                <p className="font-semibold">{formatDate(inv.dueDate)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Kalemler */}
        <table className="mt-10 w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-200 text-left text-[13px] text-slate-600">
              <th className="pb-3 font-semibold">Açıklama</th>
              <th className="pb-3 text-right font-semibold">Tutar</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-4">
                <p className="font-semibold">Psikolojik danışmanlık hizmeti</p>
                {inv.note && <p className="mt-0.5 text-xs text-slate-500">{inv.note}</p>}
              </td>
              <td className="py-4 text-right font-mono font-medium tabular-nums">{formatTRY(inv.subtotal)}</td>
            </tr>
          </tbody>
        </table>

        {/* Makbuz dökümü — brüt, stopaj, net, KDV, tahsil edilen */}
        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Brüt ücret</span>
              <span className="font-mono tabular-nums">{formatTRY(inv.subtotal)}</span>
            </div>
            {inv.stopajAmount > 0 && (
              <div className="flex justify-between text-slate-500">
                <span>Gelir vergisi stopajı (%{inv.stopajRate})</span>
                <span className="font-mono tabular-nums">−{formatTRY(inv.stopajAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>Net ücret</span>
              <span className="font-mono tabular-nums">{formatTRY(inv.subtotal - inv.stopajAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Hesaplanan KDV (%{inv.kdvRate})</span>
              <span className="font-mono tabular-nums">+{formatTRY(inv.kdvAmount)}</span>
            </div>
            <div className="flex justify-between border-t-2 border-slate-200 pt-3 text-base font-extrabold">
              <span>{inv.status === 'paid' ? 'Tahsil Edilen' : 'Tahsil Edilecek'}</span>
              <span className="font-mono tabular-nums">{formatTRY(inv.total)}</span>
            </div>
          </div>
        </div>

        {/* IBAN (varsa) */}
        {BUSINESS.iban && (
          <div className="mt-8 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-600">Ödeme / IBAN:</span> {BUSINESS.iban}
          </div>
        )}

        {/* Alt bilgi */}
        <div className="mt-14 border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
          <p>{[BUSINESS.taxOffice && `${BUSINESS.taxOffice} V.D.`, BUSINESS.taxId && `VKN/TCKN: ${BUSINESS.taxId}`].filter(Boolean).join(' · ')}</p>
          <p className="mt-1">Bu belge {BUSINESS.name} üzerinden oluşturulmuştur. Bizi tercih ettiğiniz için teşekkürler.</p>
        </div>
    </PrintSheet>
  )
}
