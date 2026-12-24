'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatMinutes } from '@/lib/format'

const MINUTE = 60_000

/**
 * Dakika dakika azalan süre. İlk değer sunucudan gelir (hidrasyonla aynı);
 * bitince sayfa tazelenir, "sıradaki" seans "şu an"a döner.
 * Sekme arkadayken zamanlayıcılar seyrekleştiği için geçen süre saatten ölçülür.
 */
export function MinutesLeft({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes)
  const router = useRouter()

  useEffect(() => {
    const started = Date.now()
    const id = setInterval(() => {
      const next = minutes - Math.floor((Date.now() - started) / MINUTE)
      setLeft(Math.max(next, 0))
      if (next <= 0) {
        clearInterval(id)
        router.refresh()
      }
    }, 10_000)
    return () => clearInterval(id)
  }, [minutes, router])

  return <>{formatMinutes(left)}</>
}
