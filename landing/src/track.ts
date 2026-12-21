import { property } from './property'

type Tags = { gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void; dataLayer?: unknown[] }
const page = window as Window & Tags

// Meta has its own names for the two events that matter for sales.
const META: Record<string, string> = { generate_lead: 'Lead', whatsapp_click: 'Contact' }

// Sends one event to Google Analytics and the Meta Pixel when the page loaded them. Does nothing otherwise.
export function track(name: string, params: Record<string, string> = {}) {
  page.gtag?.('event', name, params)
  if (META[name]) page.fbq?.('track', META[name], params)
  else page.fbq?.('trackCustom', name, params)
}

function addScript(src: string) {
  const script = document.createElement('script')
  script.async = true
  script.src = src
  document.head.append(script)
}

function startTags(ga4?: string, pixel?: string) {
  if (ga4) {
    page.dataLayer = page.dataLayer || []
    page.gtag = function () {
      // gtag reads the arguments object itself, as in Google's own snippet.
      // eslint-disable-next-line prefer-rest-params
      page.dataLayer!.push(arguments)
    }
    page.gtag('js', new Date())
    page.gtag('config', ga4)
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`)
  }
  if (pixel && !page.fbq) {
    // Meta's queue: calls made before fbevents.js arrives are kept and replayed.
    const queue: unknown[][] = []
    const fbq = Object.assign((...args: unknown[]) => (fbq.callMethod ? fbq.callMethod(...args) : queue.push(args)), {
      callMethod: undefined as undefined | ((...args: unknown[]) => void), queue, loaded: true, version: '2.0', push: undefined as unknown,
    })
    fbq.push = fbq
    page.fbq = fbq
    ;(page as unknown as { _fbq: typeof fbq })._fbq = fbq
    addScript('https://connect.facebook.net/en_US/fbevents.js')
    page.fbq('init', pixel)
    page.fbq('track', 'PageView')
  }
}

// Loads the tags only once the page has finished loading, so they never slow the first view.
// A preview build never loads them, so test visits stay out of the numbers.
export function loadTags() {
  // Every WhatsApp link on the page counts as a contact, wherever it sits.
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="https://wa.me/"]')
    if (link) track('whatsapp_click', { link_location: link.getAttribute('data-place') || 'page' })
  })
  const { ga4, pixel } = property.analytics ?? {}
  if (import.meta.env?.VITE_PREVIEW || (!ga4 && !pixel)) return
  const start = () => startTags(ga4?.trim(), pixel?.trim())
  if (document.readyState === 'complete') start()
  else addEventListener('load', start, { once: true })
}
