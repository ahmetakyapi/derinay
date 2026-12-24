import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PrintButton } from '@/components/invoice/PrintButton'
import { BloomMark } from '@/components/brand/BloomMark'

/**
 * Yazdırma sayfalarının ortak kâğıdı (makbuz, danışan dosyası, yıllık rapor).
 * Her zaman açık tema. Telefonda başlık alt alta dizilir; yazdırmada kenar
 * boşluğu ve araç çubuğu düşer, masaüstü yerleşimi kullanılır.
 */
export function PrintSheet({
  back,
  auto,
  brand,
  identity,
  title,
  meta,
  children,
}: {
  back: { href: string; label: string }
  auto: boolean
  brand: string
  /** Marka altındaki kimlik satırları */
  identity: React.ReactNode
  title: string
  /** Belge adının altındaki bilgi: numara, yıl, tarih */
  meta: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-100 px-3 py-5 print:bg-white print:p-0 sm:px-4 sm:py-8">
      <div className="mx-auto mb-5 flex max-w-[860px] items-center justify-between print:hidden sm:mb-6">
        <Link href={back.href} className="tap relative inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> {back.label}
        </Link>
        <PrintButton auto={auto} />
      </div>

      <div className="mx-auto max-w-[860px] rounded-2xl bg-white p-5 text-slate-900 shadow-xl print:max-w-none print:rounded-none print:p-0 print:shadow-none sm:p-12">
        <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 print:flex-row print:justify-between sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900">
                <BloomMark className="h-[22px] w-[22px] text-amber-50" />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
              </span>
              <span className="font-display text-2xl font-semibold tracking-tight">{brand}</span>
            </div>
            <div className="mt-3 text-xs leading-relaxed text-slate-500">{identity}</div>
          </div>
          <div className="print:text-right sm:text-right">
            <h1 className="font-display text-2xl font-bold leading-tight text-slate-900">{title}</h1>
            <div className="mt-1.5">{meta}</div>
          </div>
        </header>
        {children}
      </div>
    </div>
  )
}
