'use client'

import { Fragment, useRef } from 'react'
import { m, useInView } from 'motion/react'
import { cn } from '@/lib/utils'
import { EASE_OUT_EXPO } from '@/lib/variants'

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'blockquote'

/**
 * Kelime kelime maskeden yükselen metin — editoryal sitelerin imza girişi.
 *
 * Her kelime kendi `overflow-hidden` kutusunda durur; içteki span %110
 * aşağıdan yerine oturur. Satır kırılımı tarayıcıya kalır (kelime bazlı
 * olduğu için dar ekranda da doğru kırılır).
 *
 * Erişilebilirlik: ekran okuyucu tam cümleyi `sr-only` kopyadan okur;
 * parçalı kelimeler `aria-hidden`.
 *
 * Kuyruklu harfler (ğ, ç, ş, y, g) maskede kesilmesin diye kutu altta
 * 0.14em pay alır ve aynı kadar negatif marjla satır aralığı korunur.
 *
 * Maske `overflow-hidden` DEĞİL, yalnız alt kenarı kesen `clip-path`: eskisi
 * kutunun üstünü de kesiyordu ve kahramandaki "İşini"nin İ noktası, Ş/Ü
 * işaretleri ve italik "Dinlendir"in çıkıntısı kırpılıyordu (Kasım 2026).
 * Kelime alttan geldiği için yalnız alt kenarın kesmesi yeterli.
 * Kalıcı `will-change` yok: her kelime ayrı katman olarak bellekte kalıyordu.
 */
export function RevealText({
  text,
  as = 'span',
  className,
  wordClassName,
  delay = 0,
  stagger = 0.055,
  duration = 1,
  play,
  cssDelay,
  once = true,
}: {
  text: string
  as?: Tag
  className?: string
  /** Her kelimeye eklenecek sınıf (ör. vurgu rengi) */
  wordClassName?: (word: string, index: number) => string | undefined
  delay?: number
  stagger?: number
  duration?: number
  /** Verilirse görünürlük yerine bu bayrak oynatır (ör. açılış perdesi bitince) */
  play?: boolean
  once?: boolean
  /**
   * Verilirse hareket JS'siz, saf CSS ile oynar (`.reveal-word`): ilk boyamada
   * başlar, hidrasyonu BEKLEMEZ. Gecikme açılış perdesinin CSS zaman
   * çizelgesine eklenir (`--intro-wait`). Kahramanın LCP başlığı için:
   * motion sürümü telefonda JS gelene kadar başlığı gizli tutuyordu (LCP 4,4 sn).
   */
  cssDelay?: number
}) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once, margin: '0px 0px -10% 0px' })
  const show = play ?? inView
  const words = text.split(' ')
  const Comp = as as 'span'

  if (cssDelay !== undefined) {
    return (
      <Comp className={className}>
        <span className="sr-only">{text}</span>
        <span aria-hidden>
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="mb-[-0.14em] inline-block pb-[0.14em] align-top [clip-path:inset(-0.5em_-0.25em_0_-0.25em)]">
                <span
                  className={cn('reveal-word inline-block', wordClassName?.(w, i))}
                  style={{ '--d': `${cssDelay + i * stagger}s`, '--dur': `${duration}s` } as React.CSSProperties}
                >
                  {w}
                </span>
              </span>
              {i < words.length - 1 && ' '}
            </Fragment>
          ))}
        </span>
      </Comp>
    )
  }

  return (
    <Comp ref={ref as React.Ref<HTMLSpanElement>} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="mb-[-0.14em] inline-block pb-[0.14em] align-top [clip-path:inset(-0.5em_-0.25em_0_-0.25em)]">
              <m.span
                className={cn('inline-block', wordClassName?.(w, i))}
                data-enter
                initial={{ y: '110%' }}
                animate={{ y: show ? '0%' : '110%' }}
                transition={{ duration, ease: EASE_OUT_EXPO, delay: show ? delay + i * stagger : 0 }}
              >
                {w}
              </m.span>
            </span>
            {i < words.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </Comp>
  )
}
