'use client'

import { useEffect } from 'react'
import { LazyMotion, domMax } from 'motion/react'

/**
 * Hareket özellikleri ilk paketin İÇİNDE (Aralık 2026).
 *
 * Eskiden `import()` ile ayrı parçadan geliyordu. Ölçüldü: Turbopack asıl kodu
 * zaten ilk pakete koyuyor, ayrı parça 283 baytlık bir yönlendirmeydi. Kazancı
 * yoktu, ama o küçük dosya inmezse `m.*` öğeleri `initial` hâlinde (görünmez)
 * kalıyor, rota perdesi kapanamadığı için "Giriş Yap" da çalışmıyordu.
 *
 * Bileşenler yine `m.*` kullanır; `strict` gözden kaçan `motion.div`i yakalar.
 *
 * `data-motion="on"`: JS'in çalıştığını layout'taki emniyet zamanlayıcısına
 * bildirir. Bildirim gelmezse `html.motion-off` sayfayı durağan gösterir.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.motion = 'on'
  }, [])
  return (
    <LazyMotion features={domMax} strict>
      {children}
    </LazyMotion>
  )
}
