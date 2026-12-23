import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readFileSync } from 'node:fs'
import { property } from './src/property.ts'
import { WIDE, avif, versioned, posterMarkup, posterStyle } from './src/hero-poster.ts'
import { faq } from './src/faq.ts'

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const firstFrame = `${property.film.dir}/frame-0001.webp`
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

// The opening picture starts downloading before any JS runs: the hero film's first frame, in AVIF, the band of it
// on screens wider than tall and the whole frame on upright ones (the same query the poster and the video use).
function heroPreload() {
  const f = property.heroFilm
  if (!f) {
    const small = `${property.film.dir}/m/frame-0001.webp`
    return [
      `<link rel="preload" as="image" href="${esc(firstFrame)}" media="(min-width: 821px)" fetchpriority="high" />`,
      `<link rel="preload" as="image" href="${esc(small)}" media="(max-width: 820px)" fetchpriority="high" />`,
    ].join('\n    ')
  }
  const link = (src: string, media: string) =>
    `<link rel="preload" as="image" type="image/avif" href="${esc(versioned(f, avif(src)))}" media="${media}" fetchpriority="high" />`
  return [link(f.desktop.poster, WIDE), link(f.mobile.poster, `not all and ${WIDE}`)].join('\n    ')
}

// The poster as plain HTML at the top of <body>: it is the first and largest paint, with no wait for the app.
function heroStill() {
  const f = property.heroFilm
  if (!f) return ''
  return [posterStyle(), posterMarkup(f)].join('\n    ')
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
