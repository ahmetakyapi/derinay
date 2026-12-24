import { notFound } from 'next/navigation'
import { PrintSheet } from '@/components/invoice/PrintSheet'
import { getClientDetail, getBusinessInfo } from '@/lib/queries'
import {
  CLIENT_STATUS_LABEL,
  SESSION_STATUS_LABEL,
  NOTE_KIND_LABEL,
  MOOD_LABEL,
  PAYMENT_METHOD_LABEL,
  OWNER_PLACEHOLDER,
} from '@/lib/constants'
import { formatTRY, formatDate, formatDateTimeLong, todayInput } from '@/lib/format'

export const dynamic = 'force-dynamic'

/**
 * Danışan Dosyası — yazdırılabilir klinik özet (tarayıcı print → PDF).
 * Süpervizyon, devir veya arşiv için: kimlik, hedefler, ölçümler,
 * seans geçmişi ve Seans Defteri tek belgede.
 */
export default async function ClientFilePrintPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ auto?: string }>
}) {
  const params = await paramsPromise
  const searchParams = await searchParamsPromise
  const [data, BUSINESS] = await Promise.all([getClientDetail(params.id), getBusinessInfo()])
  if (!data) notFound()
  const { client, notes, sessions, payments, stats, scores, goals } = data

  const GOAL_LABEL = { active: 'Devam ediyor', achieved: 'Tamamlandı', paused: 'Duraklatıldı' } as const

  return (
    <PrintSheet
      back={{ href: `/dashboard/clients/${client.id}`, label: 'Danışan Profili' }}
      auto={searchParams.auto === '1'}
      brand={BUSINESS.name}
      identity={<p>{BUSINESS.owner || OWNER_PLACEHOLDER} · {BUSINESS.title}</p>}
      title="Danışan Dosyası"
      meta={<p className="text-xs text-slate-500">{formatDate(todayInput())} itibarıyla</p>}
    >
        {/* Kimlik */}
        <div className="mt-6 grid gap-5 text-sm print:grid-cols-2 sm:grid-cols-2 sm:gap-6">
          <div>
            <p className="mb-1 text-[13px] font-semibold text-slate-600">Danışan</p>
            <p className="text-xl font-bold">{client.name}</p>
            <p className="mt-1 text-slate-500">
              {[client.email, client.phone].filter(Boolean).join(' · ') || 'İletişim bilgisi yok'}
            </p>
            {client.tags.length > 0 && (
              <p className="mt-1 text-xs text-slate-500">{client.tags.map((t) => `#${t}`).join('  ')}</p>
            )}
          </div>
          <div className="text-sm print:text-right sm:text-right">
            <p>
              <span className="text-slate-500">Durum: </span>
              <span className="font-semibold">{CLIENT_STATUS_LABEL[client.status]}</span>
            </p>
            <p className="mt-0.5">
              <span className="text-slate-500">Başlangıç: </span>
              <span className="font-semibold">{formatDate(client.startDate)}</span>
            </p>
            <p className="mt-0.5">
              <span className="text-slate-500">KVKK onamı: </span>
              <span className="font-semibold">{client.consentGiven ? 'Alındı' : 'Eksik'}</span>
            </p>
          </div>
        </div>

        {/* Özet sayılar */}
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 print:grid-cols-4 sm:grid-cols-4 rounded-xl bg-slate-50 p-4 text-center text-sm">
          <div>
            <p className="font-mono text-xl font-bold tabular-nums">{stats.completedSessions}</p>
            <p className="text-xs text-slate-500">tamamlanan seans</p>
          </div>
          <div>
            <p className="font-mono text-xl font-bold tabular-nums">{stats.noShowSessions + stats.cancelledSessions}</p>
            <p className="text-xs text-slate-500">iptal / gelmedi</p>
          </div>
          <div>
            <p className="font-mono text-xl font-bold tabular-nums">{formatTRY(stats.totalPaid, { compact: true })}</p>
            <p className="text-xs text-slate-500">toplam tahsilat</p>
          </div>
          <div>
            <p className="font-mono text-xl font-bold tabular-nums">{goals.filter((g) => g.status === 'achieved').length}/{goals.length || 0}</p>
            <p className="text-xs text-slate-500">hedef tamamlandı</p>
          </div>
        </div>

        {/* Tedavi hedefleri */}
        {goals.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 border-b border-slate-200 pb-1.5 text-[13px] font-semibold text-slate-600">
              Tedavi Hedefleri
            </h2>
            <ul className="space-y-1 text-sm">
              {goals.map((g) => (
                <li key={g.id} className="flex items-baseline justify-between gap-4">
                  <span className={g.status === 'achieved' ? 'text-slate-400 line-through' : ''}>{g.title}</span>
                  <span className="shrink-0 text-xs font-semibold text-slate-500">{GOAL_LABEL[g.status]}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* İlerleme ölçümleri */}
        {scores.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 border-b border-slate-200 pb-1.5 text-[13px] font-semibold text-slate-600">
              İlerleme Ölçümleri
            </h2>
            <table className="w-full text-sm">
              <tbody>
                {[...scores].reverse().slice(0, 12).map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-1.5 text-slate-500">{formatDate(s.date)}</td>
                    <td className="py-1.5">{s.label}</td>
                    <td className="py-1.5 text-right font-mono font-semibold tabular-nums">
                      {s.value}{s.scaleMax ? ` / ${s.scaleMax}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {scores.length > 12 && (
              <p className="mt-1 text-xs text-slate-500">… ve {scores.length - 12} eski ölçüm</p>
            )}
          </section>
        )}

        {/* Seans geçmişi */}
        <section className="mt-8">
          <h2 className="mb-2 border-b border-slate-200 pb-1.5 text-[13px] font-semibold text-slate-600">
            Seans Geçmişi ({sessions.length})
          </h2>
          <table className="w-full text-sm">
            <tbody>
              {sessions.slice(0, 40).map((s) => (
                <tr key={s.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-1.5 text-slate-500">{formatDateTimeLong(s.date)}</td>
                  <td className="py-1.5">{SESSION_STATUS_LABEL[s.status]}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{formatTRY(s.fee)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sessions.length > 40 && (
            <p className="mt-1 text-xs text-slate-500">… ve {sessions.length - 40} eski seans</p>
          )}
        </section>

        {/* Seans Defteri */}
        {notes.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 border-b border-slate-200 pb-1.5 text-[13px] font-semibold text-slate-600">
              Seans Defteri ({notes.length} Not)
            </h2>
            <div className="space-y-4">
              {notes.map((n) => (
                <div key={n.id} className="break-inside-avoid rounded-lg border border-slate-100 p-3.5">
                  <p className="mb-1 text-xs text-slate-500">
                    {formatDateTimeLong(String(n.createdAt))} · {NOTE_KIND_LABEL[n.kind]}
                    {n.mood ? ` · ruh hali: ${MOOD_LABEL[n.mood]}` : ''}
                  </p>
                  {n.title && <p className="wrap-break-word font-semibold">{n.title}</p>}
                  <p className="mt-0.5 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-700">{n.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Ödeme özeti */}
        {payments.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 border-b border-slate-200 pb-1.5 text-[13px] font-semibold text-slate-600">
              Ödemeler ({payments.length})
            </h2>
            <table className="w-full text-sm">
              <tbody>
                {payments.slice(0, 20).map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-1.5 text-slate-500">{formatDate(p.date)}</td>
                    <td className="py-1.5">{PAYMENT_METHOD_LABEL[p.method]}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{formatTRY(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payments.length > 20 && (
              <p className="mt-1 text-xs text-slate-500">… ve {payments.length - 20} eski ödeme</p>
            )}
          </section>
        )}

        {/* Alt bilgi — gizlilik */}
        <div className="mt-12 border-t border-slate-200 pt-5 text-center text-xs text-slate-500">
          <p className="font-semibold text-slate-500">Gizli: Bu dosya özel nitelikli kişisel veri içerir.</p>
          <p className="mt-1">
            {BUSINESS.name} · {BUSINESS.owner || OWNER_PLACEHOLDER} tarafından {formatDate(todayInput())} tarihinde oluşturulmuştur.
            KVKK kapsamında yalnızca yetkili kişilerle paylaşılabilir.
          </p>
        </div>
    </PrintSheet>
  )
}
