import shots from '@/lib/shots.json'
import { cn } from '@/lib/utils'

/**
 * Panelin GERÇEK ekran görüntüsü (`scripts/capture-shots.mjs`, demo verisi).
 *
 * Açık ve koyu tema için iki `<img>` basılır, biri CSS ile gizlidir: tema sınıfla
 * değiştiği için `<picture media>` işe yaramaz; `loading="lazy"` gizli olanı
 * indirmez. `theme` verilirse tek tema basılır (gece adasında açık ekran gibi).
 * Ölçüler `lib/shots.json`'dan gelir, yer önceden ayrılır.
 */
const SHOTS = shots as Record<string, { w: number; h: number; sizes: number[] }>
type Theme = 'light' | 'dark'

export function Shot({
  name,
  alt,
  sizes,
  theme,
  className,
}: {
  name: string
  alt: string
  sizes: string
  theme?: Theme
  className?: string
}) {
  const themes: Theme[] = theme ? [theme] : ['light', 'dark']
  return themes.map((t) => {
    const key = `${name}-${t}`
    const { w, h, sizes: widths } = SHOTS[key]
    return (
      // next/image kullanılmıyor (CLAUDE.md §9); boyutlar betikte üretildi
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={t}
        src={`/shots/${key}-${widths[0]}.webp`}
        srcSet={widths.map((x) => `/shots/${key}-${x}.webp ${x}w`).join(', ')}
        sizes={sizes}
        width={w}
        height={h}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn('h-auto w-full select-none', !theme && (t === 'light' ? 'dark:hidden' : 'hidden dark:block'), className)}
      />
    )
  })
}
