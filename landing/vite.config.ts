import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readFileSync } from 'node:fs'
import { property } from './src/property.ts'
import { STILL_ID, SLIM_QUERY, stillPlace, stillMarkup } from './src/cinema-still.ts'
import { faq } from './src/faq.ts'

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const firstFrame = property.heroFilm?.desktop.poster ?? `${property.film.dir}/frame-0001.webp`
const shareImage = property.shareImage ?? `${property.film.dir}/share.jpg` // link previews still want a JPEG

// Link previews (WhatsApp, Instagram, iMessage) need full addresses, so they only go in once property.url is set.
function shareTags() {
  const { url, brand, villa, description } = property
  if (!url) return ''
  const site = url.replace(/\/$/, '')
  const image = site + shareImage.replace(/^\./, '')
  const title = property.title ?? `${villa}, ${brand}`
  // One graph: the page, the resort it is about, and the questions shown on the page.
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': site + '/#page', url: site + '/', name: title, description,
        inLanguage: 'en', primaryImageOfPage: image, about: { '@id': site + '/#resort' },
        dateModified: new Date().toISOString().slice(0, 10),
      },
      {
        '@type': 'Place', '@id': site + '/#resort', name: brand, image,
        description: 'A 3.4-hectare resort between rice fields and forest in Ubud, Bali, where K-Club plans 19 one-bedroom Cocoon villas.',
        address: { '@type': 'PostalAddress', addressLocality: 'Ubud', addressRegion: 'Bali', addressCountry: 'ID' },
        sameAs: ['https://kclububud.com/'],
      },
      {
        '@type': 'FAQPage', '@id': site + '/#faq',
        mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  }
  return [
    `<link rel="canonical" href="${esc(site)}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${esc(site)}/" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:site_name" content="${esc(brand)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

// The opening picture starts downloading before any JS runs. The cinematic opening uses its still in AVIF
// (with 16:9 frames, an upright slice for phone screens); the older openings preload their first frame.
function heroPreload() {
  const c = property.cinema
  if (!c) {
    const small = property.heroFilm?.mobile.poster ?? `${property.film.dir}/m/frame-0001.webp`
    return [
      `<link rel="preload" as="image" href="${esc(firstFrame)}" media="(min-width: 821px)" fetchpriority="high" />`,
      `<link rel="preload" as="image" href="${esc(small)}" media="(max-width: 820px)" fetchpriority="high" />`,
    ].join('\n    ')
  }
  const set = (ws: number[], slim: boolean) => ws.map((w) => `${c.still.base}${slim ? '-m' : ''}-${w}.avif?v=${c.version} ${w}w`).join(', ')
  // One still for every screen (an upright film): no phone slice.
  if (!c.still.phone.length)
    return `<link rel="preload" as="image" type="image/avif" imagesrcset="${esc(set(c.still.widths, false))}" imagesizes="100vw" fetchpriority="high" />`
  return [
    `<link rel="preload" as="image" type="image/avif" imagesrcset="${esc(set(c.still.widths, false))}" imagesizes="100vw" media="(min-aspect-ratio: 9/16)" fetchpriority="high" />`,
    `<link rel="preload" as="image" type="image/avif" imagesrcset="${esc(set(c.still.phone, true))}" imagesizes="100vw" media="(max-aspect-ratio: 9/16)" fetchpriority="high" />`,
  ].join('\n    ')
}

// The opening aerial as plain HTML at the top of <body>: it is the first and largest paint, with no wait for the app.
// Fixed over the screen until CinemaHero moves it into the hero, placed in line with the canvas by the same sum.
function heroStill() {
  const c = property.cinema
  if (!c) return ''
  const focus = c.chapters[0].focus ?? 0.5
  const aspect = c.aspect ?? 16 / 9
  // Width from the picture itself (1px short of the screen): the root's clientWidth leaves out a reserved scrollbar gutter.
  const place = `(function(){var i=document.querySelector('#${STILL_ID} img');if(!i)return;` +
    `var p=(${stillPlace.toString()})(i.clientWidth+1,i.clientHeight||innerHeight,${aspect},${focus},matchMedia('${SLIM_QUERY}').matches);` +
    `i.style.objectPosition=p[0].toFixed(2)+'px '+p[1].toFixed(2)+'px'})()`
  return [
    `<style>html{scrollbar-gutter:stable}body>#${STILL_ID}>img{position:fixed;z-index:1;top:0;left:0;width:calc(100% - 1px);height:100vh;height:100svh;object-fit:cover;pointer-events:none}</style>`,
    stillMarkup(c),
    `<script>${place}</script>`,
  ].join('\n    ')
}

// PREVIEW=1 builds a review copy (preview.html) whose enquiry form sends nothing and that search engines skip.
const preview = process.env.PREVIEW === '1'

const seoText = new URL('./seo-text.html', import.meta.url)

// The @font-face rules and the motion setting go inline, so the first paint waits for no extra file.
const fontFaces = readFileSync(new URL('../aerial/fonts/type.css', import.meta.url), 'utf8')
  .replace(/url\((\d)\.woff2\)/g, 'url(./aerial/fonts/$1.woff2)')
  .replace(/\s*\n\s*/g, '')
const motionSetting = readFileSync(new URL('../motion.js', import.meta.url), 'utf8')
  .replace(/^\s*\/\/.*$/gm, '').trim()

// Fills the {{...}} slots in index.html, so the page head follows property.ts too.
const slots: Record<string, string> = {
  brand: esc(property.brand),
  title: esc(property.title ?? property.brand),
  description: esc(property.description),
  heroPreload: heroPreload(),
  heroStill: heroStill(),
  share: preview ? '<meta name="robots" content="noindex, nofollow" />' : shareTags(),
  fonts: `<style>${fontFaces}</style>`,
  motion: motionSetting,
  // The page text as plain HTML for crawlers and AI assistants that do not run JavaScript. React replaces it on load.
  // Refresh it with `node prerender.mjs` after changing the copy.
  seo: existsSync(seoText) ? readFileSync(seoText, 'utf8').trim() : '',
}
const propertyHead: Plugin = {
  name: 'property-head',
  transformIndexHtml: (html) => {
    const filled = html.replace(/\{\{(\w+)\}\}/g, (_, key: string) => slots[key])
    // The preview opens the next version of the 3D viewer, so the live one stays as it is until it ships.
    return preview ? filled.replaceAll('./model-view.js', './model-view-v12.js').replaceAll('./model-view.css', './model-view-v12.css') : filled
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), propertyHead],
  define: preview ? { 'import.meta.env.VITE_PREVIEW': '"1"' } : undefined,
  base: './',
  build: { sourcemap: true, assetsDir: 'opening', rollupOptions: { output: { entryFileNames:'opening/app-[hash].js', assetFileNames:'opening/[name]-[hash][extname]' } } },
})
