import { ImageResponse } from 'next/og'

/**
 * Paylaşım görseli — bağlantı gönderilince görünen kart (1200×630).
 *
 * Landing kahramanının aynısı: kâğıt zeminde iki satırlık manşet, sağda
 * kemerli pencerede gün batımı. Yazı tipi istek anında çekilir; çekilemezse
 * varsayılanla (yerleşim bozulmadan) çizilir. Satori CSS değişkeni bilmediği
 * için renkler burada elle yazılıdır (tailwind.config paletinden).
 */
export const alt = 'Derinay · Psikologlar İçin Danışan ve Finans Takibi'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const LINE_1 = 'İşini Düzenle,'
const LINE_2 = 'Kafanı Dinlendir'
const BRAND = 'Derinay'
const SUBTITLE = 'Psikologlar İçin Danışan ve Finans Takibi'

async function loadGoogleFont(family: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`)
    ).text()
    const url = css.match(/src: url\((.+?)\)/)?.[1]
    if (!url) return null
    const res = await fetch(url)
    return res.ok ? await res.arrayBuffer() : null
  } catch {
    return null
  }
}

export default async function OgImage() {
  const [display, body] = await Promise.all([
    loadGoogleFont('Schibsted+Grotesk:wght@800', LINE_1 + LINE_2 + BRAND),
    loadGoogleFont('Schibsted+Grotesk:wght@500', SUBTITLE),
  ])
  const fonts = [
    display && { name: 'DerinayDisplay', data: display, style: 'normal' as const, weight: 800 as const },
    body && { name: 'DerinayBody', data: body, style: 'normal' as const, weight: 500 as const },
  ].filter((f): f is NonNullable<typeof f> => f !== null)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#f4eee2',
          backgroundImage:
            'radial-gradient(circle at 0% 0%, rgba(63,124,114,0.18) 0%, transparent 45%), ' +
            'radial-gradient(circle at 100% 10%, rgba(179,137,46,0.20) 0%, transparent 45%)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 0 64px 72px', width: 760 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ display: 'flex', position: 'relative', width: 64, height: 64, borderRadius: 18, background: '#1e1c18', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="38" height="38" viewBox="0 0 24 24">
                <g fill="#faf5e9">
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse key={deg} cx="12" cy="6.3" rx="2.45" ry="5.1" transform={`rotate(${deg} 12 12)`} />
                  ))}
                  <circle cx="12" cy="12" r="2.35" />
                </g>
              </svg>
              <div style={{ position: 'absolute', top: -5, right: -5, width: 17, height: 17, borderRadius: 99, background: '#b3892e', border: '3px solid #f4eee2' }} />
            </div>
            <div style={{ display: 'flex', fontFamily: 'DerinayDisplay', fontSize: 36, letterSpacing: -1.4, color: '#1e1c18' }}>{BRAND}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontFamily: 'DerinayDisplay', fontSize: 88, letterSpacing: -4.4, lineHeight: 1.06, color: '#1e1c18' }}>{LINE_1}</div>
            <div style={{ display: 'flex', fontFamily: 'DerinayDisplay', fontSize: 88, letterSpacing: -4.4, lineHeight: 1.06, color: '#2f625a' }}>{LINE_2}</div>
            <svg width="330" height="34" viewBox="0 0 320 64" preserveAspectRatio="none" style={{ marginTop: 6 }}>
              <path fill="#cda85a" d="M4 40C22 22 62 12 118 15C172 18 218 24 262 15C288 10 306 12 318 18L315 39C298 34 282 39 264 43C240 49 208 54 170 51C124 47 82 56 42 58C26 59 12 56 2 51Z" />
            </svg>
          </div>

          <div style={{ display: 'flex', fontFamily: 'DerinayBody', fontSize: 30, letterSpacing: -0.5, color: '#57534a' }}>{SUBTITLE}</div>
        </div>

        <div style={{ display: 'flex', position: 'absolute', right: 72, top: 64, width: 330, height: 502, borderRadius: '165px 165px 44px 44px', overflow: 'hidden' }}>
          <svg width="330" height="502" viewBox="0 0 330 502">
            <defs>
              <linearGradient id="gok" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1c3b37" />
                <stop offset="60%" stopColor="#3f7c72" />
                <stop offset="100%" stopColor="#cda85a" />
              </linearGradient>
              <linearGradient id="gunes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f3dfae" />
                <stop offset="100%" stopColor="#cf9f3f" />
              </linearGradient>
            </defs>
            <rect width="330" height="502" fill="url(#gok)" />
            <circle cx="180" cy="286" r="120" fill="#e6c67c" opacity="0.18" />
            <circle cx="180" cy="286" r="76" fill="url(#gunes)" />
            <path d="M0 336V298C46 270 92 278 132 296C172 314 214 316 252 300C286 286 312 280 330 292V336Z" fill="#17302c" opacity="0.5" />
            <path d="M0 336V318C60 300 110 312 168 326C224 338 280 320 330 312V336Z" fill="#17302c" opacity="0.85" />
            <rect y="334" width="330" height="168" fill="#17302c" />
            {[[70, 352, 210], [92, 374, 170], [84, 396, 186], [116, 418, 126], [108, 440, 142], [140, 462, 80]].map(([x, y, w]) => (
              <rect key={y} x={x} y={y} width={w} height="3" rx="1.5" fill="#e6c67c" opacity="0.6" />
            ))}
          </svg>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  )
}
