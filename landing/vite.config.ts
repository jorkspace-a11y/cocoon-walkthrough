import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readFileSync } from 'node:fs'
import { property } from './src/property.ts'
import { faq } from './src/faq.ts'

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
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

// The opening picture starts downloading before any JS runs. V28: the top-down aerial the two curtains are cut from,
// in AVIF, the wide picture on screens wider than tall and the upright one on the others (the query the page uses).
function heroPreload() {
  const set = (ws: number[], m: string) => ws.map(w => `./films/aerial/top-${m}${w}.avif ${w}w`).join(', ')
  return [
    `<link rel="preload" as="image" type="image/avif" imagesrcset="${set([1280, 1920, 2560, 3840], '')}" imagesizes="100vw" media="(min-aspect-ratio: 1/1)" fetchpriority="high" />`,
    `<link rel="preload" as="image" type="image/avif" imagesrcset="${set([810, 1215], 'm-')}" imagesizes="100vw" media="(max-aspect-ratio: 1/1)" fetchpriority="high" />`,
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
  heroStill: '',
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
