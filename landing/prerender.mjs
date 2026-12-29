// Writes seo-text.html: the text of the built page as plain HTML, for crawlers and AI assistants
// that read the HTML without running JavaScript. Vite puts it inside #root, and React replaces it on load.
// Usage: build, serve the site, then `node prerender.mjs http://localhost:8765/index.html` and build again.
// Needs Playwright (not a project dependency).
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'

const { chromium } = createRequire(import.meta.url)('playwright')
const url = process.argv[2] ?? 'http://localhost:8765/index.html'
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(1500)
const height = await page.evaluate(() => document.documentElement.scrollHeight)
for (let y = 0; y < height; y += 450) {
  await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
  await page.waitForTimeout(120)
}
await page.waitForTimeout(1500)
// Closed answers of the questions are page text too.
await page.evaluate(() => document.querySelectorAll('[role="region"][hidden]').forEach((e) => { e.hidden = false }))

const html = await page.evaluate(() => {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const clean = (t) => t.replace(/\s+/g, ' ').trim()
  const shown = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (e.getAttribute('aria-hidden') === 'true' || e.hidden) return false
      if (getComputedStyle(e).display === 'none' && !e.classList.contains('sr-only')) return false
    }
    return true
  }
  // Live figures change every day and are fetched in the browser: leave them out of the static copy.
  const live = /unavailable|live price|last checked/i
  const block = 'h2, h3, h4, p, li, a[href], figcaption'
  // Words as written in the source, not as CSS shows them (capitals), with line breaks kept as spaces.
  const words = (el) => { const copy = el.cloneNode(true); copy.querySelectorAll('br').forEach((br) => br.replaceWith(' ')); copy.querySelectorAll('[aria-hidden="true"]').forEach((e) => e.remove()); return clean(copy.textContent) }
  const out = []
  const parts = [...document.querySelectorAll('#root section[id], #root footer')]
  const hero = document.querySelector('#root h1')
  // The hero title draws its letters in hidden copies: read only the text a screen reader would read.
  const spoken = (el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    let text = '', node
    while ((node = walk.nextNode())) if (!node.parentElement.closest('[aria-hidden="true"]')) text += node.textContent
    return clean(text)
  }
  if (hero) out.push(`<h1>${esc(spoken(hero))}</h1>`)
  for (const part of parts) {
    const lines = []
    const seen = new Set()
    for (const el of part.querySelectorAll(block)) {
      if (!shown(el) || el.closest('form, button, label, select, nav, .mag-credit, .mag-hint, .rd-caption')) continue
      if (el.matches('li') && el.querySelector('button')) continue
      if (el.matches('li, a') && el.querySelector('p, h2, h3, h4, li')) continue
      if (el.matches('p, a, figcaption') && el.parentElement.closest('li, a')) continue
      const label = el.matches('h2, h3, h4') && el.getAttribute('aria-label')
      const text = clean(label || words(el))
      if (text.length < 2 || seen.has(text) || live.test(text)) continue
      seen.add(text)
      const tag = el.tagName.toLowerCase()
      if (tag === 'a') {
        const href = el.getAttribute('href')
        lines.push(`<p><a href="${esc(href)}">${esc(text)}</a></p>`)
      } else if (tag === 'figcaption') lines.push(`<p>${esc(text)}</p>`)
      else lines.push(`<${tag}>${esc(text)}</${tag}>`)
    }
    if (!lines.length) continue
    const grouped = lines.join('\n').replace(/(?:<li>.*<\/li>\n?)+/g, (run) => `<ul>\n${run.trim()}\n</ul>\n`).trim()
    const wrap = part.tagName === 'FOOTER' ? 'footer' : 'section'
    out.push(`<${wrap}${part.id ? ` id="${part.id}-text"` : ''}>\n${grouped}\n</${wrap}>`)
  }
  return `<div class="seo-text">\n<main>\n${out.join('\n')}\n</main>\n</div>`
})
await browser.close()
writeFileSync(new URL('./seo-text.html', import.meta.url), html + '\n')
console.log('seo-text.html:', html.split(/\s+/).length, 'words')
