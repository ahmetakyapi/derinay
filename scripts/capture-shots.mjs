/**
 * Landing'deki gerçek ekran görüntülerini üretir → public/shots/*.webp
 *
 *   node scripts/capture-shots.mjs            (panel http://localhost:3000'de açıkken)
 *
 * YALNIZ YEREL VE YALNIZ DEMO VERİ. Panelin gerçek veritabanı danışan
 * bilgisi taşır; betik bu yüzden localhost dışında bir adresi reddeder ve
 * `SHOTS_DEMO=1` ister. `db:seed` bütün tabloları sildiği için demo verisi
 * ayrı bir veritabanında kurulur (`DATABASE_URL` onu göstermeli).
 *
 * Playwright projenin bağımlılığı değildir: `npm i --no-save playwright`.
 * Giriş şifresi `APP_PASSWORD` ortam değişkeninden okunur.
 * `SHOTS_NOW=2026-12-24T08:20:00Z` verilirse tarayıcı saati de kurulur.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import sharp from 'sharp'

const BASE = process.env.SHOTS_URL ?? 'http://localhost:3000'
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(BASE) || process.env.SHOTS_DEMO !== '1') {
  console.error('✗ Yalnız yerel panel + demo veritabanı: SHOTS_DEMO=1 ve localhost gerekir.')
  process.exit(1)
}
const { chromium } = createRequire(import.meta.url)('playwright')
const OUT = new URL('../public/shots/', import.meta.url).pathname
mkdirSync(OUT, { recursive: true })

/** Ölçüler `Shot` bileşenine gider: yer önceden ayrılır, sayfa zıplamaz */
const manifest = {}

/** Her görüntü iki genişlikte yazılır; `<img srcset>` ekrana göre seçer */
async function save(png, name, widths) {
  const { width, height } = await sharp(png).metadata()
  const sizes = [...new Set(widths.map((w) => Math.min(w, width)))]
  for (const w of sizes) await sharp(png).resize({ width: w }).webp({ quality: 82 }).toFile(`${OUT}${name}-${w}.webp`)
  manifest[name] = { w: width, h: height, sizes }
  console.log(name, `${width}×${height}`)
}

const browser = await chromium.launch()

async function open(theme, viewport, scale) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, isMobile: viewport.width < 700, timezoneId: 'Europe/Istanbul', locale: 'tr-TR', reducedMotion: 'reduce' })
  await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme)
  const page = await ctx.newPage()
  if (process.env.SHOTS_NOW) await page.clock.install({ time: new Date(process.env.SHOTS_NOW) })
  await page.goto(`${BASE}/login`)
  await page.fill('input[type=password]', process.env.APP_PASSWORD ?? '')
  await page.click('button[type=submit]')
  await page.waitForURL('**/dashboard')
  const go = async (path) => {
    await page.goto(BASE + path, { waitUntil: 'load' })
    await page.waitForTimeout(1500)
    // Hareket özellikleri boş zamanda iner; kurulu saat onu bekletiyordu
    if (process.env.SHOTS_NOW) await page.clock.runFor(4000)
    await page.waitForTimeout(800)
  }
  return { ctx, page, go }
}

/** Başlığı verilen kart — kartın kendisi, kenar payı olmadan */
const card = (page, title) => page.locator('section.glass, div.glass, form.glass', { has: page.getByRole('heading', { name: title }) }).last()

async function run(theme) {
  const wide = await open(theme, { width: 1440, height: 900 }, 1.5)
  await wide.go('/dashboard/clients?q=Ay%C5%9Fe')
  const client = await wide.page.locator('a[href*="/dashboard/clients/"]').first().getAttribute('href')
  for (const [name, path] of [['genel', '/dashboard'], ['ajanda', '/dashboard/agenda'], ['danisan', client], ['analiz', '/dashboard/analytics']]) {
    await wide.go(path)
    await save(await wide.page.screenshot(), `${name}-${theme}`, [960, 1920])
  }
  await wide.ctx.close()

  // Kart kesitleri: uzun görüş alanı, kaydırma girişi oynamadan
  const tall = await open(theme, { width: 1240, height: 3600 }, 2)
  const crop = async (title, name) => save(await card(tall.page, title).screenshot(), `${name}-${theme}`, [560, 1120])
  await tall.go('/dashboard')
  await crop('Bugün', 'kart-bugun')
  // Aynı kart gizlilik modunda — güven bölümündeki anahtar ikisi arasında geçer
  await tall.page.evaluate(() => document.documentElement.classList.add('privacy'))
  await tall.page.waitForTimeout(600)
  await crop('Bugün', 'kart-bugun-gizli')
  await tall.page.evaluate(() => document.documentElement.classList.remove('privacy'))
  await tall.go(client)
  await save(await card(tall.page, 'Seans Yolculuğu').screenshot(), `kart-yolculuk-${theme}`, [960, 1880])
  await crop('Ruh Hali Takibi', 'kart-ruh-hali')
  await crop('Tedavi Hedefleri', 'kart-hedefler')
  await crop('İlerleme Ölçümü', 'kart-olcum')
  const form = await tall.page.locator('form', { hasText: 'Kayıt Türü' }).boundingBox()
  await save(await tall.page.screenshot({ clip: { x: form.x - 18, y: form.y - 14, width: form.width + 36, height: form.height + 28 } }), `kart-not-${theme}`, [560, 1120])
  await tall.ctx.close()

  // Dizin önizlemeleri: yalnız içerik sütunu (kenar çubuğu olmadan), 5:4
  const mid = await open(theme, { width: 1160, height: 760 }, 2)
  for (const [name, path, find] of [
    ['dizin-danisan', client],
    ['dizin-ajanda', '/dashboard/agenda'],
    ['dizin-defter', client, 'Seans Defteri'],
    ['dizin-gelir', '/dashboard/finances'],
    ['dizin-makbuz', '/dashboard/invoices'],
    ['dizin-analiz', '/dashboard/analytics'],
  ]) {
    await mid.go(path)
    if (find) {
      await mid.page.getByRole('heading', { name: find }).first().evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await mid.page.mouse.wheel(0, -40)
      await mid.page.waitForTimeout(800)
    }
    const x = Math.round((await mid.page.locator('main > div').first().boundingBox()).x)
    await save(await mid.page.screenshot({ clip: { x, y: 0, width: 1160 - x, height: Math.round(((1160 - x) * 4) / 5) } }), `${name}-${theme}`, [640, 1280])
  }
  await mid.ctx.close()

  const phone = await open(theme, { width: 390, height: 844 }, 2)
  await phone.go('/dashboard')
  await save(await phone.page.screenshot(), `telefon-${theme}`, [390, 780])
  await phone.page.setViewportSize({ width: 390, height: 5200 })
  await phone.page.waitForTimeout(1200)
  await save(await card(phone.page, 'Bekleyen Tahsilat').screenshot(), `kart-tahsilat-${theme}`, [390, 780])
  await phone.ctx.close()
}

await Promise.all([run('light'), run('dark')])
await browser.close()
writeFileSync(new URL('../lib/shots.json', import.meta.url), `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 1)}\n`)
