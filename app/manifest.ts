import type { MetadataRoute } from 'next'

/**
 * PWA manifesti — panel telefonun ana ekranına eklendiğinde
 * uygulama gibi (adres çubuğu olmadan, kendi ikonu ve açılış rengiyle) açılır.
 * iOS manifest ikonlarını kullanmaz; orada app/apple-icon.tsx devrededir.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Derinay',
    short_name: 'Derinay',
    description:
      'Psikologlar için danışan, seans, makbuz ve gelir-gider takibini tek yerde toplayan panel.',
    // Ana ekrandan açılınca önce landing; giriş kişinin kendi seçimi
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f4eee2',
    theme_color: '#f4eee2',
    lang: 'tr',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png', purpose: 'any' },
    ],
  }
}
