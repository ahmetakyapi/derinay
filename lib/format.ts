import { LOCALE, CURRENCY } from './constants'

/** Para birimi: 1234.5 → "₺1.234,50" */
export function formatTRY(value: number | string, opts?: { compact?: boolean }): string {
  const n = typeof value === 'string' ? Number(value) : value
  if (opts?.compact && Math.abs(n) >= 1000) {
    // "₺16 B" DEĞİL: `B` Türkçede "bin" mi "billion" mı belirsizdi ve mono
    // yüzde iki rakam yuvası boşlukla ayrı duruyordu. Birim açık yazılır.
    const [unit, word] = Math.abs(n) >= 999_950 ? [1_000_000, 'mn'] : [1000, 'bin']
    const short = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(Math.abs(n) / unit)
    return `${n < 0 ? '-' : ''}₺${short} ${word}`
  }
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 2,
  }).format(n)
}

/** Grafik ekseni: "₺22,5 bin" — boşluk bölünmez (SVG etiketi iki satıra kırılıyordu), sıfır kuruşsuz */
export function formatAxisTRY(value: number): string {
  return value === 0 ? '₺0' : formatTRY(value, { compact: true }).replace(' ', '\u00a0').replace(/,00$/, '')
}

/** "15 Mart 2026" */
export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(date))
}

/** "15 Mar" — kısa */
export function formatDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(new Date(date))
}

/** "15 Mar 14:00" */
export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

/**
 * "15 Mar 2026 14:00" — YIL DAHİL.
 * Arşivlenen PDF çıktılarında yılsız tarih (formatDateTime) belirsiz kalıyor.
 */
export function formatDateTimeLong(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

/** "15 Mart" — gün + tam ay adı (yıl yok) */
export function formatDayMonth(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' }).format(new Date(date))
}

/** "Pazartesi, 15 Mart" — sayfa başlığı üstündeki tarih etiketi */
export function formatWeekdayLong(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(new Date(date))
}

/** "15 Mart Pazartesi" — gün gruplu listelerin başlığı */
export function formatDayHeading(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric', month: 'long', weekday: 'long',
  }).format(new Date(date))
}

/** "Mart 2026" */
export function formatMonth(date: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(new Date(date))
}

/** YYYY-MM ay anahtarı */
export function monthKey(date: Date | string): string {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Ay anahtarından kısa etiket: "2026-03" → "Mar" */
export function monthKeyToLabel(key: string): string {
  const [y, m] = key.split('-').map(Number)
  return new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(new Date(y, m - 1, 1))
}

/**
 * İsimden baş harfler: "Ayşe Yılmaz" → "AY".
 * Türkçe locale ŞART — aksi halde "İrem" → "I" olur ("İ" değil).
 */
export function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toLocaleUpperCase(LOCALE) ?? '')
      .join('') || '—'
  )
}

/** Başlangıç tarihinden bugüne süre: "4 ay", "1 yıl 2 ay" */
export function durationSince(start: Date | string): string {
  const s = new Date(start)
  const now = new Date()
  let months = (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth())
  if (months < 1) return 'Yeni'
  const years = Math.floor(months / 12)
  months = months % 12
  const parts: string[] = []
  if (years) parts.push(`${years} yıl`)
  if (months) parts.push(`${months} ay`)
  return parts.join(' ')
}

/** Yüzde değişimi: önceki→şimdiki. null = önceki 0 */
export function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / Math.abs(previous)) * 100
}

/**
 * İstanbul duvar saati, sunucunun yerel saatiyle kurulmuş `Date` olarak.
 *
 * Seans saatleri formdan "2026-12-24T17:00" olarak gelir ve sunucunun yerel
 * saatinde yorumlanır (Vercel'de UTC): kayıt 17:00 yazar, 17:00 okunur. Ama
 * `new Date()` gerçek andır; UTC sunucuda seansla karşılaştırınca "2 saat
 * sonra" 5 saat görünüyordu. "Şu an"ı seansla karşılaştıran her yer bunu kullanır.
 */
export function wallClockNow(at = new Date()): Date {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Istanbul', hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(at).map((x) => [x.type, Number(x.value)]),
  )
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
}

/**
 * Tarih alanının varsayılanı: İstanbul'un bugünü ("2026-12-24").
 * `new Date().toISOString()` UTC gününü verir; gece 00.00–03.00 arası form
 * bir önceki günle açılıyordu.
 */
export function todayInput(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date())
}

/** 47 → "47 dk", 128 → "2 sa 8 dk", 120 → "2 sa" */
export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60)
  const min = total % 60
  if (!h) return `${min} dk`
  return min ? `${h} sa ${min} dk` : `${h} sa`
}
