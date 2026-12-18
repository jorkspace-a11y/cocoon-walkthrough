import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { property } from './src/property.ts'

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const firstFrame = `${property.film.dir}/frame-0001.jpg`

// Link previews (WhatsApp, Instagram, iMessage) need full addresses, so they only go in once property.url is set.
function shareTags() {
  const { url, brand, villa, description, contact } = property
  if (!url) return ''
  const site = url.replace(/\/$/, '')
  const image = site + firstFrame.replace(/^\./, '')
  const title = property.title ?? `${villa}, ${brand}`
  const place = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: `${villa}, ${brand}`,
    description,
    url: site + '/',
    image,
    ...(contact.address && { address: contact.address }),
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
    `<script type="application/ld+json">${JSON.stringify(place).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

// PREVIEW=1 builds a review copy (preview.html) whose enquiry form sends nothing and that search engines skip.
const preview = process.env.PREVIEW === '1'

// Fills the {{...}} slots in index.html, so the page head follows property.ts too.
const slots: Record<string, string> = {
  brand: esc(property.brand),
  title: esc(property.title ?? property.brand),
  description: esc(property.description),
  firstFrame: esc(firstFrame),
  share: preview ? '<meta name="robots" content="noindex, nofollow" />' : shareTags(),
}
const propertyHead: Plugin = {
  name: 'property-head',
  transformIndexHtml: (html) => html.replace(/\{\{(\w+)\}\}/g, (_, key: string) => slots[key]),
}

export default defineConfig({
  plugins: [react(), tailwindcss(), propertyHead],
  define: preview ? { 'import.meta.env.VITE_PREVIEW': '"1"' } : undefined,
  base: './',
  build: { assetsDir: 'opening', rollupOptions: { output: { entryFileNames:'opening/app-[hash].js', assetFileNames:'opening/[name]-[hash][extname]' } } },
})
