import Link from 'next/link'
import { DatabaseBackup, AlertTriangle, CheckCircle2, Building2, Landmark, Target, MessageSquareText, HandCoins } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { SettingsForm } from '@/components/forms/SettingsForm'
import { getBusinessInfo, getReminderConfig, getTaxSettings, getIncomeGoal } from '@/lib/queries'
import { BUSINESS_FIELD_LABELS, isPlaceholderValue, type BusinessInfo } from '@/lib/constants'

export const metadata = { title: 'Ayarlar' }

const SECTIONS = [
  { id: 'kimlik', label: 'İşletme Kimliği', icon: Building2 },
  { id: 'vergi', label: 'Vergi Oranları', icon: Landmark },
  { id: 'hedef', label: 'Gelir Hedefi', icon: Target },
  { id: 'hatirlatma', label: 'Hatırlatma Mesajı', icon: MessageSquareText },
  { id: 'tahsilat', label: 'Tahsilat Mesajı', icon: HandCoins },
  { id: 'veri', label: 'Veri', icon: DatabaseBackup },
] as const

export default async function SettingsPage() {
  const [business, reminder, taxSettings, incomeGoal] = await Promise.all([
    getBusinessInfo(),
    getReminderConfig(),
    getTaxSettings(),
    getIncomeGoal(),
  ])

  // Makbuz/rapor başlığında görünen alanlardan hangileri hâlâ yer tutucu?
  const missing = (Object.keys(BUSINESS_FIELD_LABELS) as (keyof BusinessInfo)[]).filter((k) =>
    isPlaceholderValue(business[k]),
  )

  return (
    <>
      <PageHeader
        title="Ayarlar"
        subtitle="Makbuz Bilgilerin, Vergi Oranların ve Mesaj Şablonların"
      />

      {/* Masaüstünde solda bölüm dizini: altı form alt alta uzun bir sütundu,
          aranan ayar kaydırılarak bulunuyordu. Telefonda yatay kayan şerit. */}
      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Ayar bölümleri" className="-mx-1 mb-6 flex gap-1 overflow-x-auto px-1 pb-1 lg:sticky lg:top-8 lg:mb-0 lg:flex-col lg:self-start lg:overflow-visible">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-500/8 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white lg:min-h-10"
            >
              <s.icon className="h-4 w-4 text-slate-500 dark:text-slate-400" /> {s.label}
            </a>
          ))}
        </nav>

        <div className="min-w-0 max-w-3xl">
        {/* Kimlik tamlığı — makbuz kesmeden önce görülmesi gereken tek uyarı */}
        {missing.length > 0 ? (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div className="min-w-0 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                {missing.length} alan eksik, makbuzda boş görünecek
              </p>
              <p className="mt-0.5">
                {missing.map((k) => BUSINESS_FIELD_LABELS[k]).join(' · ')}
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/6 p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <p className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              İşletme kimliğin eksiksiz, makbuz ve raporlar hazır.
            </p>
          </div>
        )}

        <SettingsForm
          business={business}
          reminderTemplate={reminder.template}
          debtTemplate={reminder.debtTemplate}
          taxSettings={taxSettings}
          incomeGoal={incomeGoal}
        />

        {/* Veri yönetimi */}
        <div id="veri" className="glass mt-6 scroll-mt-24 rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">Veri</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tüm kayıtlarını CSV / JSON olarak dışa aktar.</p>
          <Link
            href="/dashboard/backup"
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-500/20 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-indigo-500/40 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
          >
            <DatabaseBackup className="h-4 w-4" /> Yedekleme Sayfasına Git
          </Link>
        </div>
        </div>
      </div>
    </>
  )
}
